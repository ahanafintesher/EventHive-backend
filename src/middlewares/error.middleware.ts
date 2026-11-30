
import type { NextFunction, Request, Response } from "express";
import sendResponse from "../utils/response";

const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.error(err);

  sendResponse(res, {
    statusCode: err.statusCode || 500,
    success: false,
    message: err.message || "Internal Server Error",
    error: err,
  });
};

export default globalErrorHandler;
