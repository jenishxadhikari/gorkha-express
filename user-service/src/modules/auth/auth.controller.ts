import { z } from "zod";
import type { CookieOptions, Request, Response } from "express";

import { asyncHandler } from "../../lib/async-handler.js";
import { env } from "../../config/env.js";
import { HttpError } from "../../lib/error.js";
import { HttpStatus } from "../../config/http-status-codes.js";
import { AuthSchema } from "./auth.schema.js";
import { AuthService } from "./auth.service.js";

function cookieOptions(maxAge: number): CookieOptions {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge,
  };
}

const register = asyncHandler(async (req: Request, res: Response) => {
  const validation = AuthSchema.registerSchema.safeParse(req.body);
  if (!validation.success) {
    throw new HttpError.BadRequestError(z.prettifyError(validation.error));
  }

  const { otpSessionId } = await AuthService.register(validation.data);

  return res
    .status(HttpStatus.Code.OK)
    .cookie("otp_session", otpSessionId, cookieOptions(env.OTP_TTL * 1000))
    .json({
      success: true,
      message: "Verification mail sent. Please verify your account.",
    });
});

const verify = asyncHandler(async(req: Request, res: Response) => {
  const otpSessionId = req.cookies.otp_session
  const validation = AuthSchema.verifySchema.safeParse(req.body);
  if (!validation.success || !otpSessionId) {
    throw new HttpError.BadRequestError();
  }

  await AuthService.verify({otpSessionId, otp: validation.data.otp})

  return res.status(HttpStatus.Code.CREATED).json({
    success: true,
    message: "Account created."
  })
});

export const AuthController = {
  register,
  verify,
};
