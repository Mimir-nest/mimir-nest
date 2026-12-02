import { HttpError } from "../utils/httpError.js";
import { ZodError } from "zod";
export const notFoundHandler = (_req, _res, next) => {
    next(new HttpError(404, "Route not found"));
};
export const errorHandler = (error, _req, res, _next) => {
    const isMalformedJson = error?.type === "entity.parse.failed" && error?.status === 400;
    const statusCode = error instanceof HttpError
        ? error.statusCode
        : error instanceof ZodError
            ? 400
            : isMalformedJson
                ? 400
            : 500;
    if (statusCode === 500) {
        console.error("Unhandled API error:", error);
    }
    const message = statusCode === 500
        ? "Internal server error"
        : isMalformedJson
            ? "Invalid JSON request body"
        : error instanceof Error ? error.message : "Request failed";
    res.status(statusCode).json({
        error: {
            code: error instanceof HttpError
                ? error.code
                : error instanceof ZodError
                    ? "VALIDATION_ERROR"
                    : isMalformedJson
                        ? "INVALID_JSON"
                    : "INTERNAL_SERVER_ERROR",
            message,
            ...(error instanceof HttpError && error.details
                ? { details: error.details }
                : error instanceof ZodError
                    ? { details: error.issues }
                    : {}),
        },
    });
};
