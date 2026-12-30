import type { Response } from "express";

import { HttpStatus } from "../config/http-status-codes.js";

export class ApiError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }

  static handler(err: ApiError, res: Response) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  }
}

class BadRequestError extends ApiError {
  constructor(
    message = HttpStatus.Message.BAD_REQUEST,
    statusCode = HttpStatus.Code.BAD_REQUEST,
  ) {
    super(message, statusCode);
  }
}

class UnauthorizedError extends ApiError {
  constructor(
    message = HttpStatus.Message.UNAUTHORIZED,
    statusCode = HttpStatus.Code.UNAUTHORIZED,
  ) {
    super(message, statusCode);
  }
}

class ForbiddenError extends ApiError {
  constructor(
    message = HttpStatus.Message.FORBIDDEN,
    statusCode = HttpStatus.Code.FORBIDDEN,
  ) {
    super(message, statusCode);
  }
}

class NotFoundError extends ApiError {
  constructor(
    message = HttpStatus.Message.NOT_FOUND,
    statusCode = HttpStatus.Code.NOT_FOUND,
  ) {
    super(message, statusCode);
  }
}

class ConflictError extends ApiError {
  constructor(
    message = HttpStatus.Message.CONFLICT,
    statusCode = HttpStatus.Code.CONFLICT,
  ) {
    super(message, statusCode);
  }
}

class TooManyRequestsError extends ApiError {
  constructor(
    message = HttpStatus.Message.TOO_MANY_REQUESTS,
    statusCode = HttpStatus.Code.TOO_MANY_REQUESTS,
  ) {
    super(message, statusCode);
  }
}

class InternalServerError extends ApiError {
  constructor(
    message = HttpStatus.Message.INTERNAL_SERVER_ERROR,
    statusCode = HttpStatus.Code.INTERNAL_SERVER_ERROR,
  ) {
    super(message, statusCode);
  }
}

export const HttpError = {
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  TooManyRequestsError,
  InternalServerError,
};
