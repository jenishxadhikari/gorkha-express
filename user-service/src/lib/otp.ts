import otpGenerator from "otp-generator";
import crypto from "node:crypto";

import redis from "../db/redis.js";
import { env } from "../config/env.js";
import { VerifyInput } from "../modules/auth/auth.schema.js";
import { HttpError } from "./error.js";

function generateOtp() {
  return otpGenerator.generate(6, {
    upperCaseAlphabets: false,
    lowerCaseAlphabets: false,
    specialChars: false,
  });
}

function hashOtp(otp: string) {
  return crypto
    .createHmac("sha256", env.OTP_HMAC_SECRET)
    .update(otp)
    .digest("hex");
}

interface CreateInput {
  firstName: string;
  lastName: string;
  email: string;
  hashedPassword: string;
}

interface UserData extends CreateInput {
  hashedOtp: string;
}

async function create(data: CreateInput) {
  const rateKey = `otp:rate:${data.email}`;
  const otpCount = (await redis.get(rateKey)) ?? "0";
  if (parseInt(otpCount) >= env.OTP_RATE_MAX_PER_HOUR) {
    throw new HttpError.TooManyRequestsError(
      "Too many attempts. Try again later.",
    );
  }

  const otp = generateOtp();
  const hashedOtp = hashOtp(otp);
  const otpSessionId = crypto.randomUUID();

  const userData = {
    ...data,
    hashedOtp,
  };

  await redis.set(
    `otp:session:${otpSessionId}`,
    JSON.stringify(userData),
    "EX",
    env.OTP_TTL,
  );
  await redis.incr(rateKey);
  await redis.expire(rateKey, 3600);

  return { otp, otpSessionId };
}

async function verify(data: VerifyInput) {
  const res = await redis.get(`otp:session:${data.otpSessionId}`);
  if (!res) {
    throw new HttpError.UnauthorizedError("Failed to verify your account.");
  }
  const user: UserData = JSON.parse(res);

  const attemptsKey = `otp:attempts:${user.email}`;
  const attemptsCount = (await redis.get(attemptsKey)) ?? "0";
  if (parseInt(attemptsCount) >= env.OTP_ATTEMPTS_MAX_PER_HOUR) {
    throw new HttpError.TooManyRequestsError(
      "Too many attempts. Try again later.",
    );
  }

  const hashedOtp = hashOtp(data.otp);

  if (
    crypto.timingSafeEqual(
      Buffer.from(hashedOtp, "hex"),
      Buffer.from(user.hashedOtp, "hex"),
    )
  ) {
    await redis.del(attemptsKey);
    await redis.del(`otp:session:${data.otpSessionId}`);
    await redis.del(`otp:rate:${user.email}`);
    return user ;
  } else {
    await redis.incr(attemptsKey);
    await redis.expire(attemptsKey, 3600);
    return null;
  }
}

export const Otp = {
  create,
  verify,
};
