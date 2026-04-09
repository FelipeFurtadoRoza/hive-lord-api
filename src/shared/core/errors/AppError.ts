import { ErrorCode } from "./ErrorCodes";

export class AppError extends Error {
  public readonly message: string;
  public readonly statusCode: number;
  public readonly details?: any;
  public readonly errorCode?: ErrorCode;

  constructor(message: string, statusCode = 400, details?: any, errorCode?: ErrorCode) {
    super(message);
    this.message = message;
    this.statusCode = statusCode;
    this.details = details;
    this.errorCode = errorCode;
    this.name = 'AppError';
  }
}