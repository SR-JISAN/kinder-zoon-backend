import { z } from "zod";
import { CatchAsync } from "../utils/catchAsync";
import { Request, Response, NextFunction } from "express";
import AppError from "../utils/appError";
import httpStatus from "http-status";

export const validationRequest = (zodSchema: z.ZodObject) => {
  return CatchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const result = zodSchema.safeParse(req.body ?? {});

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));

      throw new AppError(httpStatus.BAD_REQUEST, "Validation failed", errors);
    }

    req.body = result.data;
    next();
  });
};
