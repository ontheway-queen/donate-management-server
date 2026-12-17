import config from '../../config/config';

// OTP types constants
export const OTP_TYPES = {
  reset_admin: 'reset_admin',
  verify_admin: 'verify_admin',
};

// Environment
export const IS_LIVE: boolean = config.NODE_ENV === 'DEV' ? false : true;

// Max Age
export const MAX_AGE_7D = 7 * 24 * 60 * 60 * 1000;

//Project Info
export const PROJECT_NAME = '';
export const PROJECT_LOGO = '';
export const PROJECT_ICON = '';

export const PROJECT_EMAIL = '';
export const PROJECT_NUMBER = '';
export const PROJECT_ADDRESS = '';
export const PROJECT_URL_ADMIN = '';

export const OTP_EMAIL_SUBJECT = 'Your One Time Password For Verification';

// Default data get limit
export const DATA_LIMIT = 100;
export const OTP_DEFAULT_EXPIRY = 3;

//error logs level
export const ERROR_LEVEL_DEBUG = 'DEBUG';
export const ERROR_LEVEL_INFO = 'INFO';
export const ERROR_LEVEL_WARNING = 'WARNING';
export const ERROR_LEVEL_ERROR = 'ERROR';
export const ERROR_LEVEL_CRITICAL = 'CRITICAL';

// SOCKET PANEL TYPE
export const SOCKET_ADMIN = 'Admin';

// User Type
export const USER_TYPE = {
  ADMIN: 'Admin',
} as const;

// Token Expiry Time

export const ACCESS_TOKEN_EXPIRE_TIME = IS_LIVE ? '15m' : '3d';
export const REFRESH_TOKEN_EXPIRE_TIME = '7d';

// cookie name
export const ADMIN_COOKIE_NAME = 'c_8f2a91';
