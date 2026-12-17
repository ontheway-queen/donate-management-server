export interface OTPType {
  type: string;
}
export interface IInsertOTPPayload extends OTPType {
  hashed_otp: string;
  email?: string;
}

export interface IGetOTPPayload extends OTPType {
  email: string;
}

export interface IChangePasswordPayload {
  old_password: string;
  new_password: string;
}
