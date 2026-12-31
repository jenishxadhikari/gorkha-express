import argon from "argon2";

import redis from "../../db/redis.js";
import { HttpError } from "../../lib/error.js";
import { Otp } from "../../lib/otp.js";
import { Auth } from "../../lib/auth.js";
import { sendMail } from "../../lib/mail.js";
import { AuthRepository } from "./auth.repository.js";
import {
  LoginInput,
  RefreshInput,
  RegisterInput,
  VerifyInput,
} from "./auth.schema.js";
import { env } from "../../config/env.js";

async function register(data: RegisterInput) {
  const user = await AuthRepository.getUserByEmail(data.email);
  if (user) {
    throw new HttpError.ConflictError(
      "An account with this email already exists.",
    );
  }

  const hashedPassword = await argon.hash(data.password);
  const userData = {
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    hashedPassword,
  };
  const { otp, otpSessionId } = await Otp.create(userData);

  await sendMail({
    to: data.email,
    subject: "Verify your account",
    html: otp,
  });

  return { otpSessionId };
}

async function verify(data: VerifyInput) {
  const user = await Otp.verify(data);
  if (!user) {
    throw new HttpError.UnauthorizedError("Failed to verify your account.");
  }

  await AuthRepository.createUser({
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    password: user.hashedPassword,
    emailVerified: true,
  });

  await sendMail({
    to: user.email,
    subject: "Account verified",
    html: "Account verified successfully, you can now use our services.",
  });

  return;
}

async function login(data: LoginInput, deviceId: string) {
  const user = await AuthRepository.getUserByEmail(data.email);
  if (!user) {
    throw new HttpError.UnauthorizedError("Invalid credentials.");
  }

  const isValidPassword = await argon.verify(user.password, data.password);
  if (!isValidPassword) {
    throw new HttpError.UnauthorizedError("Invalid credentials.");
  }

  const jti = crypto.randomUUID();
  const accessToken = Auth.generateAccessToken(user.id);
  const refreshToken = Auth.generateRefreshToken(user.id, jti);

  await redis.set(
    `refresh:${user.id}:${deviceId}`,
    jti,
    "EX",
    env.REFRESH_TOKEN_EXP_SEC,
  );

  const { password, ...safeUser } = user;

  await redis.set(
    `user:${user.id}`,
    JSON.stringify(safeUser),
    "EX",
    env.REDIS_USER_TTL,
  );

  return { accessToken, refreshToken };
}

async function refresh(data: RefreshInput) {
  const payload = Auth.verifyRefreshToken(data.refreshToken);

  const storedJti = await redis.get(`refresh:${payload.id}:${data.deviceId}`);
  if(!storedJti){
    throw new HttpError.UnauthorizedError()
  }
  if (storedJti !== payload.jti) {
    await redis.del(`refresh:${payload.id}:${data.deviceId}`);
    throw new HttpError.UnauthorizedError();
  }

  const jti = crypto.randomUUID();
  const newAccessToken = Auth.generateAccessToken(payload.id);
  const newRefreshToken = Auth.generateRefreshToken(payload.id, jti);

  await redis.set(
    `refresh:${payload.id}:${data.deviceId}`,
    jti,
    "EX",
    env.REFRESH_TOKEN_EXP_SEC,
  );

  return { newAccessToken, newRefreshToken };
}

export const AuthService = {
  register,
  verify,
  login,
  refresh,
};
