
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { Role } from "../types";
import { AppError } from "../utils/AppError";
import config from "../config/env";


const auth = (...roles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    
    const header = req.headers.authorization;
    if (!header) {
      throw new AppError(401, "Authentication token is missing");
    }

    const parts = header.trim().split(/\s+/);
    let token: string | undefined;

    if (parts.length === 1) {
      token = parts[0];
    } else if (parts.length === 2 && parts[0]?.toLowerCase() === "bearer") {
      token = parts[1];
    }
    if (!token) {
      throw new AppError(401, "Invalid authentication token");
    }

    let decoded: string | jwt.JwtPayload;

    try {
      decoded = jwt.verify(token, config.jwt_secret);
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new AppError(401, "Authentication token has expired");
      }
      throw new AppError(401, "Invalid authentication token");
    }

    if (
      typeof decoded === "string" ||
      typeof decoded.id !== "number" ||
      (decoded.role !== "attendee" && decoded.role !== "organizer")
    ) {
      throw new AppError(401, "Invalid authentication token");
    }

    // 3. role ঠিক আছে কিনা
    if (roles.length > 0 && !roles.includes(decoded.role)) {
      throw new AppError(403, "You do not have permission to perform this action");
    }

    req.user = { id: decoded.id, role: decoded.role };
    next();
  };
};

export default auth;
