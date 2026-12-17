export interface OTPType {
  type: string;
}
export interface IInsertOTPPayload extends OTPType {
  hashed_otp: string;
  email?: string;
  agency_id?: number;
}

export interface IGetOTPPayload extends OTPType {
  email: string;
  agency_id?: number;
}

export interface IChangePasswordPayload {
  old_password: string;
  new_password: string;
}
