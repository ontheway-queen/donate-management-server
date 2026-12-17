import { Knex } from 'knex';
import { USER_TYPE } from '../constants/projectConstants';

export type TUser = 'Admin' | 'Assessor' | 'Customer';

export type TLastNo = '';

// Db or Transaction connection types
export type TDB = Knex | Knex.Transaction;

export interface ITokenParseAdmin {
  user_id: number;
  session_id: string;
  username: string;
  name: string;
  photo?: string | null;
  user_email: string;
  is_main_user: boolean;
  phone_number?: string | null;
  role_id: number;
  status: boolean;
  two_fa?: boolean;
  socket_id?: string | null;
  create_date: string;
}

export interface ISendEmailOTPReqBody {
  email: string;
  type: string;
}

export interface IMatchOTPReqBody {
  email: string;
  otp: string;
  type: string;
}

export interface IInsertAuthSessionPayload {
  id: string;
  user_id: number;
  user_type: TUser;
  refresh_token_hash: string;
  user_agent?: string;
  ip_address?: string;
  location?: string;
  device?: string;
  is_revoked?: boolean;
  expires_at: string;
}

export interface IGetAuthSessionData {
  id: string;
  user_id: number;
  user_type: TUser;
  refresh_token_hash: string;
  user_agent?: string;
  ip_address?: string;
  location?: string;
  device?: string;
  is_revoked?: boolean;
  expires_at: string;
  created_at: string;
}

export interface IGetAuthSessionWiserUserAdminData {
  id: string;
  user_id: number;
  user_type: TUser;
  refresh_token_hash: string;
  user_agent?: string;
  ip_address?: string;
  location?: string;
  device?: string;
  is_revoked?: boolean;
  expires_at: string;
  created_at: string;
  username: string;
  name: string;
  phone_number: string;
  role_id: number;
  photo?: string | null;
  email: string;
  status: boolean;
  socket_id?: string;
  is_main_user: boolean;
  two_fa?: boolean;
}

export interface IGetAuthSessionWiserUserEmployeeData {
  id: string;
  user_id: number;
  employee_id: string;
  user_type: TUser;
  refresh_token_hash: string;
  user_agent?: string;
  ip_address?: string;
  location?: string;
  device?: string;
  is_revoked?: boolean;
  expires_at: string;
  created_at: string;
  username: string;
  name: string;
  phone_number: string;
  photo?: string;
  email: string;
  status: boolean;
  socket_id?: string;
  two_fa?: boolean;
}

export interface IGetAuthSessionQuery {
  id?: string;
  user_id?: number;
  user_type: TUser;
  is_revoked?: boolean;
  expired?: boolean;
}

export interface IUpdateAuthSessionPayload {
  user_agent?: string;
  ip_address?: string;
  device?: string;
  refresh_token_hash?: string;
  location?: string;
  is_revoked?: boolean;
  expires_at?: string;
}

export type TypeUser = (typeof USER_TYPE)[keyof typeof USER_TYPE];
