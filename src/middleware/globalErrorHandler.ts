import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";

export const notFound = (req: Request, res: Response, next: NextFunction) => {
  next(new AppError(404, `Route ${req.method} ${req.originalUrl} not found`));
};

// ৪টা parameter থাকতেই হবে, নাহলে Express একে error handler ভাববে না
const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  // আমাদের নিজের বানানো error
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
    return;
  }

  // ভুল JSON body
  if (err?.type === "entity.parse.failed") {
    res.status(400).json({ success: false, message: "Invalid JSON in request body" });
    return;
  }

  // PostgreSQL error (raw SQL error কখনো দেখানো যাবে না)
  if (err?.code === "23505") {
    res.status(409).json({ success: false, message: "Resource already exists" });
    return;
  }
  if (["23514", "23502", "23503", "22P02", "22003"].includes(err?.code)) {
    res.status(400).json({ success: false, message: "Invalid input data" });
    return;
  }

  console.error("Unhandled error:", err);
  res.status(500).json({ success: false, message: "Internal Server Error" });
};

export default globalErrorHandler;
