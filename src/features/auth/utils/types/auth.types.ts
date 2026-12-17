export interface ILoginReqBody {
  user_or_email: string;
  password: string;
}

export interface IResetPassReqBody {
  token: string;
  password: string;
}

export interface ILogin2FAReqBody {
  otp: string;
  user_or_email: string;
}
