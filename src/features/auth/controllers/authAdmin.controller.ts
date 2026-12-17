import { Request, Response } from 'express';
import AbstractController from '../../../abstract/abstract.controller';
import AuthAdminService from '../services/authAdmin.service';
import AuthValidator from '../utils/validators/auth.validator';
import config from '../../../config/config';
import {
  ADMIN_COOKIE_NAME,
  MAX_AGE_7D,
} from '../../../utils/constants/projectConstants';

export default class AuthAdminController extends AbstractController {
  private service = new AuthAdminService();
  private validator = new AuthValidator();
  constructor() {
    super();
  }

  public login = this.asyncWrapper.wrap(
    { bodySchema: this.validator.loginValidator },
    async (req: Request, res: Response) => {
      const { code, refreshToken, ...data } = await this.service.login(req);

      if (refreshToken) {
        res
          .cookie(ADMIN_COOKIE_NAME, refreshToken, {
            httpOnly: true,
            secure: config.NODE_ENV === 'PROD' ? true : false,
            sameSite: config.NODE_ENV === 'PROD' ? 'none' : 'strict',
            path: '/',
            maxAge: MAX_AGE_7D,
          })
          .status(code)
          .json(data);
      } else {
        res.status(code).json(data);
      }
    },
  );

  public login2FA = this.asyncWrapper.wrap(
    { bodySchema: this.validator.login2FAValidator },
    async (req: Request, res: Response) => {
      const { code, refreshToken, ...data } = await this.service.login2FA(req);

      if (refreshToken) {
        res
          .cookie(ADMIN_COOKIE_NAME, refreshToken, {
            httpOnly: true,
            secure: config.NODE_ENV === 'PROD' ? true : false,
            sameSite: config.NODE_ENV === 'PROD' ? 'none' : 'strict',
            path: '/',
            maxAge: MAX_AGE_7D,
          })
          .status(code)
          .json(data);
      } else {
        res.status(code).json(data);
      }
    },
  );

  public resetPassword = this.asyncWrapper.wrap(
    { bodySchema: this.validator.resetPasswordValidator },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.resetPassword(req);
      res.status(code).json(data);
    },
  );

  public refreshToken = this.asyncWrapper.wrap(
    null,
    async (req: Request, res: Response) => {
      const { code, refreshToken, ...data } =
        await this.service.refreshToken(req);

      if (refreshToken) {
        res
          .cookie(ADMIN_COOKIE_NAME, refreshToken, {
            httpOnly: true,
            secure: config.NODE_ENV === 'PROD' ? true : false,
            sameSite: config.NODE_ENV === 'PROD' ? 'none' : 'strict',
            path: '/',
            maxAge: MAX_AGE_7D,
          })
          .status(code)
          .json(data);
      } else {
        res.status(code).json(data);
      }
    },
  );
}
