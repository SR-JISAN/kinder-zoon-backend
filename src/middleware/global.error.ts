import type { ErrorRequestHandler } from "express";
import httpStatus from "http-status";
import { Prisma } from "../generated/prisma/client";
import config from "../config";
import AppError from "../utils/appError";

export const globalError: ErrorRequestHandler = (
  error: unknown,
  req,
  res,
  next,
) => {
  if (config.node_env === "development") {
    console.error("Error from global error handler:", error);
  }

  let statusCode = Number(httpStatus.INTERNAL_SERVER_ERROR);
  let errorMessage = "Internal Server Error";
  let errorName = "Internal Server Error";

  let errorDetails: { field: string; message: string }[] | undefined;

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    errorMessage = error.message;
    errorName = error.name;
    errorDetails = error.errors;
  } else if (error instanceof Prisma.PrismaClientValidationError) {
    statusCode = httpStatus.BAD_REQUEST;
    errorMessage = "Invalid data provided";
  } else if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case "P2002":
        statusCode = httpStatus.CONFLICT;
        errorMessage = "Duplicate record already exists";
        break;

      case "P2003":
        statusCode = httpStatus.BAD_REQUEST;
        errorMessage = "Foreign key constraint failed";
        break;

      case "P2025":
        statusCode = httpStatus.NOT_FOUND;
        errorMessage = "Requested record was not found";
        break;

      default:
        statusCode = httpStatus.BAD_REQUEST;
        errorMessage = "Database operation failed";
    }
  } else if (error instanceof Prisma.PrismaClientInitializationError) {
    if (error.errorCode === "P1000") {
      statusCode = httpStatus.INTERNAL_SERVER_ERROR;
      errorMessage = "Database authentication failed";
    } else if (error.errorCode === "P1001") {
      statusCode = httpStatus.SERVICE_UNAVAILABLE;
      errorMessage = "Database server is unreachable";
    }
  } else if (error instanceof Prisma.PrismaClientUnknownRequestError) {
    statusCode = httpStatus.INTERNAL_SERVER_ERROR;
    errorMessage = "Unknown database error";
  } else if (error instanceof Error) {
    errorMessage = error.message;
    errorName = error.name;
  }

  const isDevelopment = config.node_env === "development";

  res.status(statusCode).json({
    success: false,
    statusCode,
    name: isDevelopment ? errorName : "Internal Server Error",
    message: isDevelopment
      ? errorMessage
      : statusCode >= 500
        ? "Internal Server Error"
        : errorMessage,

    errors: errorDetails,

    error: isDevelopment ? error : undefined,
    stack: isDevelopment && error instanceof Error ? error.stack : undefined,
  });
};
