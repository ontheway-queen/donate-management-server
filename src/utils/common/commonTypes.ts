import type { db } from '../../app/database';
import { USER_TYPE } from '../constants/projectConstants';

export type TUser = 'ADMIN' | 'DONOR' | 'STUDENT' | 'TEACHER';

export type TLastNo = '';

// Db or Transaction connection types
export type TDrizzleDb = typeof db;
export type TTransaction = Parameters<
  Parameters<TDrizzleDb['transaction']>[0]
>[0];
export type TDB = TDrizzleDb | TTransaction;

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
  refresh_token_hash: string;
  user_agent?: string;
  ip_address?: string;
  location?: string;
  device?: string;
  is_revoked?: boolean;
  expires_at: string;
}

export interface IGetAuthSessionQuery {
  id?: string;
  user_id?: number;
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
