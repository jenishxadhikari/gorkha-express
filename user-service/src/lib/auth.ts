import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";

import { env } from "../config/env.js";
import { z } from "zod";

function generateAccessToken(userId: string) {
  return jwt.sign(
    {
      id: userId,
    },
    env.ACCESS_TOKEN_SECRET,
    { expiresIn: env.ACCESS_TOKEN_EXP as SignOptions["expiresIn"] },
  );
}

const accessPayload = z.object({
  id: z.string(),
});

function verifyAccessToken(token: string) {
  const payload = jwt.verify(token, env.ACCESS_TOKEN_SECRET);

  return accessPayload.parse(payload);
}

function generateRefreshToken(userId: string, jti: string) {
  return jwt.sign(
    {
      id: userId,
      jti,
    },
    env.REFRESH_TOKEN_SECRET,
    { expiresIn: env.REFRESH_TOKEN_EXP as SignOptions["expiresIn"] },
  );
}

const refreshPayload = z.object({
  id: z.string(),
  jti: z.uuid(),
});

function verifyRefreshToken(token: string) {
  const payload = jwt.verify(token, env.REFRESH_TOKEN_SECRET);
  return refreshPayload.parse(payload);
}

export const Auth = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};
