import type { Request, Response, NextFunction } from "express";

export async function asyncHandler(func: Function) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await func(req, res);
    } catch (err) {
      next(err);
    }
  };
}
