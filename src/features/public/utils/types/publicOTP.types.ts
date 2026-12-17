export type TOTPType = 'reset_admin' | 'verify_admin';

export interface ISendEmailOTPReqBody {
  email: string;
  type: TOTPType;
}

export interface IMatchOTPReqBody {
  email: string;
  otp: string;
  type: TOTPType;
}
