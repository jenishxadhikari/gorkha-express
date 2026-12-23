import type { NextFunction, Request, Response } from "express";

import { ApiError, HttpError } from "../lib/error.js";
import { logger } from "../lib/logger.js";

export function errorMiddleware(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  logger.error({ err });
  if (err instanceof ApiError) {
    return ApiError.handler(err, res);
  }

  return ApiError.handler(new HttpError.InternalServerError(err.message), res);
}
