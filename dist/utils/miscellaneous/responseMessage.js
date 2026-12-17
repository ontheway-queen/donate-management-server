"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class ResMsg {
    static HTTP_OK = 'The request completed successfully.';
    static HTTP_SUCCESSFUL = 'Resource created successfully.';
    static HTTP_BAD_REQUEST = 'Bad request syntax or invalid parameters.';
    static HTTP_UNAUTHORIZED = 'Authentication failed or credentials missing.';
    static HTTP_FORBIDDEN = 'You do not have permission to perform this action.';
    static HTTP_NOT_FOUND = 'Requested resource not found.';
    static HTTP_CONFLICT = 'The resource you are trying to create already exists.';
    static HTTP_UNPROCESSABLE_ENTITY = 'Request payload validation failed.';
    static HTTP_INTERNAL_SERVER_ERROR = 'An internal server error occurred.';
    static HTTP_ACCOUNT_INACTIVE = 'Your account is inactive. Please contact support.';
    static LOGIN_SUCCESSFUL = 'Logged in successfully.';
    static WRONG_CREDENTIALS = 'Invalid email or password.';
    static PASSWORD_CHANGED = 'Password changed successfully.';
    // OTP
    static OTP_SENT = 'OTP sent successfully';
    static OTP_MATCHED = 'OTP matched successfully';
    static OTP_INVALID = 'Invalid OTP';
    static OTP_EXPIRED = 'OTP has been expired';
    static OTP_NOT_SENT = 'Cannot send OTP now. Try again later.';
    static THREE_TIMES_EXPIRED = 'Please try again after 3 minutes before requesting a new OTP';
    static TOO_MUCH_ATTEMPT = 'You tried more then 3 time for this otp verification!';
}
exports.default = ResMsg;
