import { Request, Response } from 'express';
import AbstractController from '../../../abstract/abstract.controller';
import AdminProfileService from '../services/adminProfile.service';
import profileValidator from '../utils/validators/adminProfile.validator';
import config from '../../../config/config';
import { ADMIN_COOKIE_NAME } from '../../../utils/constants/projectConstants';

class AdminProfileController extends AbstractController {
  private profileService = new AdminProfileService();
  private profileValidator = new profileValidator();

  constructor() {
    super();
  }

  //get profile
  public getProfile = this.asyncWrapper.wrap(
    null,
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.profileService.getProfile(req);
      res.status(code).json(data);
    },
  );

  //get sessions
  public getSessions = this.asyncWrapper.wrap(
    null,
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.profileService.getSessions(req);
      res.status(code).json(data);
    },
  );

  //edit profile
  public editProfile = this.asyncWrapper.wrap(
    { bodySchema: this.profileValidator.editProfile },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.profileService.editProfile(req);

      if (data.success) {
        res.status(code).json(data);
      } else {
        this.error(data.message, code);
      }
    },
  );

  //change password
  public changePassword = this.asyncWrapper.wrap(
    { bodySchema: this.commonValidator.changePassInputValidation },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.profileService.changePassword(req);
      res.status(code).json(data);
    },
  );

  public logout = this.asyncWrapper.wrap(
    null,
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.profileService.logout(req);
      res.clearCookie(ADMIN_COOKIE_NAME, {
        path: '/',
        httpOnly: true,
        secure: config.NODE_ENV === 'PROD' ? true : false,
        sameSite: config.NODE_ENV === 'PROD' ? 'none' : 'strict',
      });
      res.status(code).json(data);
    },
  );

  public deleteAllSession = this.asyncWrapper.wrap(
    null,
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.profileService.deleteAllSession(req);
      res.status(code).json(data);
    },
  );

  public deleteSingleSession = this.asyncWrapper.wrap(
    { paramSchema: this.commonValidator.singleParamStringValidator() },
    async (req: Request, res: Response) => {
      const { code, ...data } =
        await this.profileService.deleteSingleSession(req);
      res.status(code).json(data);
    },
  );
}

export default AdminProfileController;
