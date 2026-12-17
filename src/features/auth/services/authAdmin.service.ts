import { Request } from 'express';
import AbstractServices from '../../../abstract/abstract.service';
import Lib from '../../../utils/lib/lib';
import {
  ILogin2FAReqBody,
  ILoginReqBody,
  IResetPassReqBody,
} from '../utils/types/auth.types';
import { addDays, format } from 'date-fns';
import { v4 as uuid } from 'uuid';
import config from '../../../config/config';
import PublicEmailOTPService from '../../../utils/common/commonEmailOTP.service';
import { ITokenParseAdmin } from '../../../utils/common/commonTypes';
import {
  ACCESS_TOKEN_EXPIRE_TIME,
  ADMIN_COOKIE_NAME,
  OTP_TYPES,
  REFRESH_TOKEN_EXPIRE_TIME,
} from '../../../utils/constants/projectConstants';

export default class AuthAdminService extends AbstractServices {
  constructor() {
    super();
  }

  public async login(req: Request): Promise<{
    success: boolean;
    code: number;
    message: string;
    data?: any;
    token?: string;
    refreshToken?: string;
  }> {
    return this.db.transaction(async (trx) => {
      const { password, user_or_email } = req.body as ILoginReqBody;
      const AdminModel = this.Model.userAdminModel(trx);
      const CommonModel = this.Model.CommonModel(trx);

      const checkUserAdmin = await AdminModel.checkUserAdmin({
        user_or_email,
      });

      if (!checkUserAdmin) {
        return {
          success: false,
          code: this.StatusCode.HTTP_UNAUTHORIZED,
          message: this.ResMsg.WRONG_CREDENTIALS,
        };
      }

      const {
        password_hash,
        two_fa,
        status,
        email,
        id,
        username,
        name,
        role_id,
        photo,
        phone_number,
        is_main_user,
      } = checkUserAdmin;

      if (!status) {
        return {
          success: false,
          code: this.StatusCode.HTTP_BAD_REQUEST,
          message: this.ResMsg.HTTP_ACCOUNT_INACTIVE,
        };
      }

      const isMatch = await Lib.compareHashValue(password, password_hash);

      if (!isMatch) {
        return {
          success: false,
          code: this.StatusCode.HTTP_UNAUTHORIZED,
          message: this.ResMsg.WRONG_CREDENTIALS,
        };
      }

      if (two_fa) {
        const data = await new PublicEmailOTPService(trx).sendEmailOtp({
          email,
          type: OTP_TYPES.verify_admin,
        });

        if (data.success) {
          return {
            success: true,
            code: data.code,
            message: data.message,
            data: {
              email,
              two_fa,
            },
          };
        } else {
          return data;
        }
      }

      const session_id = uuid();

      const tokenData: ITokenParseAdmin = {
        user_id: id,
        session_id,
        username,
        user_email: email,
        name,
        is_main_user,
        phone_number,
        photo,
        role_id,
        status,
        create_date: checkUserAdmin.create_date,
      };

      const role = await AdminModel.checkRole({ id: role_id });

      const accessToken = Lib.createToken(
        tokenData,
        config.JWT_SECRET_ADMIN_ACCESS,
        ACCESS_TOKEN_EXPIRE_TIME,
      );

      const refreshToken = Lib.createToken(
        { sid: session_id },
        config.JWT_SECRET_ADMIN_REFRESH,
        REFRESH_TOKEN_EXPIRE_TIME,
      );

      const refreshTokenHash = await Lib.hashValue(refreshToken);
      const futureDate = addDays(new Date(), 7);
      const pgTimestamp = format(futureDate, 'yyyy-MM-dd HH:mm:ss');

      await CommonModel.insertAuthSessions({
        id: session_id,
        expires_at: pgTimestamp,
        refresh_token_hash: refreshTokenHash,
        user_id: id,
        user_type: 'Admin',
        user_agent: req.headers['user-agent'],
        ip_address: req.ip,
      });

      return {
        success: true,
        code: this.StatusCode.HTTP_OK,
        message: this.ResMsg.LOGIN_SUCCESSFUL,
        refreshToken,
        data: {
          two_fa,
          status,
          email,
          id,
          username,
          name,
          photo,
          phone_number,
          is_main_user,
          role,
        },
        token: accessToken,
      };
    });
  }

  public async login2FA(req: Request): Promise<{
    success: boolean;
    code: number;
    message: string;
    data?: any;
    token?: string;
    refreshToken?: string;
  }> {
    return await this.db.transaction(async (trx) => {
      const { user_or_email, otp } = req.body as ILogin2FAReqBody;

      const AdminModel = this.Model.userAdminModel(trx);
      const CommonModel = this.Model.CommonModel(trx);

      const checkUserAdmin = await AdminModel.checkUserAdmin({
        user_or_email,
      });

      if (!checkUserAdmin) {
        return {
          success: false,
          code: this.StatusCode.HTTP_UNAUTHORIZED,
          message: this.ResMsg.WRONG_CREDENTIALS,
        };
      }

      const {
        status,
        two_fa,
        id,
        username,
        name,
        role_id,
        photo,
        phone_number,
        is_main_user,
        email,
        create_date,
      } = checkUserAdmin;

      if (!status) {
        return {
          success: false,
          code: this.StatusCode.HTTP_BAD_REQUEST,
          message: this.ResMsg.HTTP_ACCOUNT_INACTIVE,
        };
      }

      const data = await new PublicEmailOTPService(trx).matchEmailOtpService({
        email,
        otp,
        type: OTP_TYPES.verify_admin,
      });

      if (!data.success) {
        return data;
      }

      const session_id = uuid();

      const tokenData: ITokenParseAdmin = {
        user_id: id,
        session_id,
        username,
        user_email: email,
        name,
        is_main_user,
        phone_number,
        photo,
        role_id,
        status,
        create_date,
      };

      const role = await AdminModel.checkRole({ id: role_id });

      const accessToken = Lib.createToken(
        tokenData,
        config.JWT_SECRET_ADMIN_ACCESS,
        ACCESS_TOKEN_EXPIRE_TIME,
      );

      const refreshToken = Lib.createToken(
        { sid: session_id },
        config.JWT_SECRET_ADMIN_REFRESH,
        REFRESH_TOKEN_EXPIRE_TIME,
      );

      const refreshTokenHash = await Lib.hashValue(refreshToken);
      const futureDate = addDays(new Date(), 7);
      const pgTimestamp = format(futureDate, 'yyyy-MM-dd HH:mm:ss');

      await CommonModel.insertAuthSessions({
        id: session_id,
        expires_at: pgTimestamp,
        refresh_token_hash: refreshTokenHash,
        user_id: id,
        user_type: 'Admin',
        user_agent: req.headers['user-agent'],
        ip_address: req.ip,
      });

      return {
        success: true,
        code: this.StatusCode.HTTP_OK,
        message: this.ResMsg.LOGIN_SUCCESSFUL,
        refreshToken,
        data: {
          two_fa,
          status,
          email,
          id,
          username,
          name,
          photo,
          phone_number,
          is_main_user,
          role,
        },
        token: accessToken,
      };
    });
  }

  public async resetPassword(req: Request) {
    return this.db.transaction(async (trx) => {
      const { password, token } = req.body as IResetPassReqBody;

      const data: any = Lib.verifyToken(
        token,
        config.JWT_SECRET_ADMIN + OTP_TYPES.reset_admin,
      );

      if (!data) {
        return {
          success: false,
          code: this.StatusCode.HTTP_UNAUTHORIZED,
          message: this.ResMsg.HTTP_UNAUTHORIZED,
        };
      }
      const { email, type } = data;

      if (type !== OTP_TYPES.reset_admin) {
        return {
          success: false,
          code: this.StatusCode.HTTP_FORBIDDEN,
          message: this.ResMsg.HTTP_FORBIDDEN,
        };
      }

      const AdminModel = this.Model.userAdminModel(trx);
      const CommonModel = this.Model.CommonModel(trx);

      const password_hash = await Lib.hashValue(password);

      const checkAdmin = await AdminModel.checkUserAdmin({ email });

      if (!checkAdmin) {
        return {
          success: false,
          code: this.StatusCode.HTTP_UNAUTHORIZED,
          message: this.ResMsg.HTTP_UNAUTHORIZED,
        };
      }

      if (!checkAdmin.status) {
        return {
          success: false,
          code: this.StatusCode.HTTP_UNAUTHORIZED,
          message: this.ResMsg.HTTP_UNAUTHORIZED,
        };
      }

      await AdminModel.updateUserAdmin(
        { password_hash },
        { id: checkAdmin.id },
      );

      await CommonModel.updateAuthSessions(
        { is_revoked: true },
        { user_type: 'Admin', user_id: checkAdmin.id },
      );

      return {
        success: true,
        code: this.StatusCode.HTTP_OK,
        message: this.ResMsg.PASSWORD_CHANGED,
      };
    });
  }

  public async refreshToken(req: Request) {
    return this.db.transaction(async (trx) => {
      const token = req.cookies[ADMIN_COOKIE_NAME];

      if (!token) {
        return {
          success: false,
          code: this.StatusCode.HTTP_UNAUTHORIZED,
          message: this.ResMsg.HTTP_UNAUTHORIZED,
        };
      }

      const payload = Lib.verifyToken(
        token,
        config.JWT_SECRET_ADMIN_REFRESH,
      ) as { sid: string } | false;

      if (!payload || !payload.sid) {
        return {
          success: false,
          code: this.StatusCode.HTTP_UNAUTHORIZED,
          message: this.ResMsg.HTTP_UNAUTHORIZED,
        };
      }

      const CommonModel = this.Model.CommonModel(trx);
      const AdminModel = this.Model.userAdminModel(trx);

      const session = await CommonModel.getAuthSessions({
        user_type: 'Admin',
        id: payload.sid,
        is_revoked: false,
        expired: false,
      });

      if (!session.length) {
        return {
          success: false,
          code: this.StatusCode.HTTP_UNAUTHORIZED,
          message: this.ResMsg.HTTP_UNAUTHORIZED,
        };
      }

      const { user_id, refresh_token_hash } = session[0];

      const validity = await Lib.compareHashValue(token, refresh_token_hash);

      if (!validity) {
        await CommonModel.updateAuthSessions(
          { is_revoked: true },
          { user_type: 'Admin', id: payload.sid },
        );
        return {
          success: false,
          code: this.StatusCode.HTTP_UNAUTHORIZED,
          message: this.ResMsg.HTTP_UNAUTHORIZED,
        };
      }

      const checkUserAdmin = await AdminModel.checkUserAdmin({
        id: user_id,
      });

      if (!checkUserAdmin) {
        return {
          success: false,
          code: this.StatusCode.HTTP_UNAUTHORIZED,
          message: this.ResMsg.WRONG_CREDENTIALS,
        };
      }

      const {
        two_fa,
        status,
        email,
        id,
        username,
        name,
        role_id,
        photo,
        phone_number,
        is_main_user,
        create_date,
      } = checkUserAdmin;

      if (!status) {
        return {
          success: false,
          code: this.StatusCode.HTTP_BAD_REQUEST,
          message: this.ResMsg.HTTP_ACCOUNT_INACTIVE,
        };
      }

      const tokenData: ITokenParseAdmin = {
        user_id: id,
        session_id: payload.sid,
        username,
        user_email: email,
        name,
        is_main_user,
        phone_number,
        photo,
        role_id,
        status,
        create_date,
      };

      const role = await AdminModel.checkRole({ id: role_id });

      const accessToken = Lib.createToken(
        tokenData,
        config.JWT_SECRET_ADMIN_ACCESS,
        ACCESS_TOKEN_EXPIRE_TIME,
      );

      const refreshToken = Lib.createToken(
        { sid: payload.sid },
        config.JWT_SECRET_ADMIN_REFRESH,
        REFRESH_TOKEN_EXPIRE_TIME,
      );

      const refreshTokenHash = await Lib.hashValue(refreshToken);
      const futureDate = addDays(new Date(), 7);
      const pgTimestamp = format(futureDate, 'yyyy-MM-dd HH:mm:ss');

      await CommonModel.updateAuthSessions(
        { expires_at: pgTimestamp, refresh_token_hash: refreshTokenHash },
        { id: payload.sid, user_type: 'Admin' },
      );

      return {
        success: true,
        code: this.StatusCode.HTTP_OK,
        message: this.ResMsg.LOGIN_SUCCESSFUL,
        refreshToken,
        data: {
          two_fa,
          status,
          email,
          id,
          username,
          name,
          photo,
          phone_number,
          is_main_user,
          role,
        },
        token: accessToken,
      };
    });
  }
}
