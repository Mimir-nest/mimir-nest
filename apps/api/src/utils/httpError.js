export class HttpError extends Error {
    statusCode;
    code;
    details;
    constructor(statusCode, message, code = "HTTP_ERROR", details) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.details = details;
    }
}
