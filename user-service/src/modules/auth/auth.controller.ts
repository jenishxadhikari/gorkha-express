import { z } from "zod";
import type { CookieOptions, Request, Response } from "express";

import { asyncHandler } from "../../lib/async-handler.js";
import { env } from "../../config/env.js";
import { HttpError } from "../../lib/error.js";
import { HttpStatus } from "../../config/http-status-codes.js";
import { AuthSchema } from "./auth.schema.js";
import { AuthService } from "./auth.service.js";
import { deviceFingerprint } from "../../lib/device-fingerprint.js";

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

const verify = asyncHandler(async (req: Request, res: Response) => {
  const otpSessionId = req.cookies.otp_session;
  const validation = AuthSchema.verifySchema.safeParse(req.body);
  if (!validation.success || !otpSessionId) {
    throw new HttpError.BadRequestError();
  }

  await AuthService.verify({ otpSessionId, otp: validation.data.otp });

  return res.status(HttpStatus.Code.CREATED).json({
    success: true,
    message: "Account created.",
  });
});

const login = asyncHandler(async (req: Request, res: Response) => {
  const validation = AuthSchema.loginSchema.safeParse(req.body);
  if (!validation.success) {
    throw new HttpError.BadRequestError(z.prettifyError(validation.error));
  }

  const deviceId = deviceFingerprint(req);
  const { accessToken, refreshToken } = await AuthService.login(
    validation.data,
    deviceId,
  );

  return res
    .status(HttpStatus.Code.OK)
    .cookie(
      "refresh_token",
      refreshToken,
      cookieOptions(env.REFRESH_TOKEN_EXP_SEC * 1000),
    )
    .json({
      success: true,
      message: "Logged In.",
      data: {
        accessToken,
      },
    });
});

const refresh = asyncHandler(async (req: Request, res: Response) => {
  const refreshToken = req.cookies.refresh_token;
  if (!refreshToken) {
    throw new HttpError.UnauthorizedError();
  }

  const deviceId = deviceFingerprint(req);
  const { newAccessToken, newRefreshToken } = await AuthService.refresh({
    refreshToken,
    deviceId,
  });

  return res
    .status(HttpStatus.Code.OK)
    .cookie(
      "refresh_token",
      newRefreshToken,
      cookieOptions(env.REFRESH_TOKEN_EXP_SEC * 1000),
    )
    .json({
      success: true,
      message: "Tokens refreshed.",
      data: {
        accessToken: newAccessToken,
      },
    });
});

export const AuthController = {
  register,
  verify,
  login,
  refresh,
};
