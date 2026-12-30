import argon from "argon2";

import { HttpError } from "../../lib/error.js";
import { Otp } from "../../lib/otp.js";
import { sendMail } from "../../lib/mail.js";
import { AuthRepository } from "./auth.repository.js";
import { RegisterInput, VerifyInput } from "./auth.schema.js";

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

export const AuthService = {
  register,
  verify,
};
