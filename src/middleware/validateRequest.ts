import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { AppError, type FieldError } from "../utils/AppError";

interface Schemas {
  body?: ZodType;
  params?: ZodType;
  query?: ZodType;
}

const validateRequest = (schemas: Schemas) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const errors: FieldError[] = [];

    const check = (schema: ZodType | undefined, value: unknown) => {
      if (!schema) return undefined;
      const result = schema.safeParse(value);
      if (!result.success) {
        for (const issue of result.error.issues) {
          errors.push({
            field: issue.path.join(".") || "body",
            message: issue.message,
          });
        }
        return undefined;
      }
      return result.data;
    };

    check(schemas.params, req.params);
    check(schemas.query, req.query);
    const body = check(schemas.body, req.body ?? {});

    if (errors.length > 0) {
      throw new AppError(400, "Validation Error", errors);
    }

    if (schemas.body) req.body = body; 
    next();
  };
};

export default validateRequest;
