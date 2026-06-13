import type { NextFunction, Request, Response } from "express";

type AsyncHandler<R extends Request = Request> = (
  req: R,
  res: Response,
  next: NextFunction,
) => Promise<unknown> | unknown;

/** Wrap async route handlers so thrown errors reach the error middleware. */
export function h<R extends Request = Request>(fn: AsyncHandler<R>) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req as R, res, next)).catch(next);
  };
}
