"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class StatusCode {
    static HTTP_OK = 200;
    static HTTP_SUCCESSFUL = 201;
    static HTTP_ACCEPTED = 202;
    static HTTP_FULFILLED = 204;
    static HTTP_BAD_REQUEST = 400;
    static HTTP_UNAUTHORIZED = 401;
    static HTTP_FORBIDDEN = 403;
    static HTTP_NOT_FOUND = 404;
    static HTTP_CONFLICT = 409;
    static HTTP_GONE = 410;
    static HTTP_UNPROCESSABLE_ENTITY = 422;
    static HTTP_TOO_MANY_REQUESTS = 429;
    static HTTP_INTERNAL_SERVER_ERROR = 500;
}
exports.default = StatusCode;
