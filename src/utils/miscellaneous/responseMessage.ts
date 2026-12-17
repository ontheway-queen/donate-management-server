class ResMsg {
  static readonly HTTP_OK = 'The request completed successfully.';
  static readonly HTTP_SUCCESSFUL = 'Resource created successfully.';
  static readonly HTTP_BAD_REQUEST =
    'Bad request syntax or invalid parameters.';
  static readonly HTTP_UNAUTHORIZED =
    'Authentication failed or credentials missing.';
  static readonly HTTP_FORBIDDEN =
    'You do not have permission to perform this action.';
  static readonly HTTP_NOT_FOUND = 'Requested resource not found.';
  static readonly HTTP_CONFLICT =
    'The resource you are trying to create already exists.';
  static readonly HTTP_UNPROCESSABLE_ENTITY =
    'Request payload validation failed.';
  static readonly HTTP_INTERNAL_SERVER_ERROR =
    'An internal server error occurred.';
  static readonly HTTP_ACCOUNT_INACTIVE =
    'Your account is inactive. Please contact support.';
  static readonly LOGIN_SUCCESSFUL = 'Logged in successfully.';
  static readonly WRONG_CREDENTIALS = 'Invalid email or password.';
  static readonly PASSWORD_CHANGED = 'Password changed successfully.';

  // OTP
  static readonly OTP_SENT = 'OTP sent successfully';
  static readonly OTP_MATCHED = 'OTP matched successfully';
  static readonly OTP_INVALID = 'Invalid OTP';
  static readonly OTP_EXPIRED = 'OTP has been expired';
  static readonly OTP_NOT_SENT = 'Cannot send OTP now. Try again later.';
  static readonly THREE_TIMES_EXPIRED =
    'Please try again after 3 minutes before requesting a new OTP';
  static readonly TOO_MUCH_ATTEMPT =
    'You tried more then 3 time for this otp verification!';
}

export default ResMsg;
