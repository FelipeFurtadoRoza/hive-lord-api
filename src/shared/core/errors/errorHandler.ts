import { APIGatewayProxyResult } from "aws-lambda";
import { AppError } from "./AppError";
import { Logger } from "../Logger";

export const errorHandler = (error: any): APIGatewayProxyResult => {
  if (error instanceof AppError || error.name === 'AppError' || error.statusCode) {
    const statusCode = error.statusCode || 400;
    Logger.warn(
      { statusCode, details: error.details },
      error.message,
    );

    return {
      statusCode: error.statusCode,
      body: JSON.stringify({
        status: "error",
        code: error.errorCode || "BAD_REQUEST",
        message: error.message,
        details: error.details,
      }),
    };
  }

  Logger.error(
    error,
    "Unhandled runtime exception trapped by Global Error Handler",
  );

  return {
    statusCode: 500,
    body: JSON.stringify({
      status: "error",
      message: "Internal server error. Please try again later.",
    }),
  };
};