class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;
  public errors?: {
    field: string;
    message: string;
  }[];

  constructor(
    statusCode: number,
    message: string,
    errors?: {
      field: string;
      message: string;
    }[],
  ) {
    super(message);
    
    this.name = "AppError";
    this.statusCode = statusCode;
    this.isOperational = true;
    this.errors = errors;

    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
