import { Request, Response } from 'express';
import AbstractController from '../../../abstract/abstract.controller';
import AdminAdministrationService from '../services/adminAdministration.service';
import AdminAdministrationValidator from '../utils/validators/adminAdministration.validator';

export default class AdminAdministrationController extends AbstractController {
  private service = new AdminAdministrationService();
  private validator = new AdminAdministrationValidator();

  constructor() {
    super();
  }

  // ========================
  // ROLE CONTROLLERS
  // ========================

  // Create Role
  public createRole = this.asyncWrapper.wrap(
    { bodySchema: this.validator.createRole },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.createRole(req);
      if (data.success) {
        res.status(code).json(data);
      } else {
        this.error(data.message, code);
      }
    },
  );

  // Get All Roles
  public getAllRoles = this.asyncWrapper.wrap(
    { querySchema: this.validator.getRoles },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.getAllRoles(req);
      res.status(code).json(data);
    },
  );

  // Get Single Role
  public getSingleRole = this.asyncWrapper.wrap(
    { paramSchema: this.commonValidator.singleParamNumValidator() },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.getSingleRole(req);
      if (data.success) {
        res.status(code).json(data);
      } else {
        this.error(data.message, code);
      }
    },
  );

  // Update Role
  public updateRole = this.asyncWrapper.wrap(
    {
      paramSchema: this.commonValidator.singleParamNumValidator(),
      bodySchema: this.validator.updateRole,
    },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.updateRole(req);
      if (data.success) {
        res.status(code).json(data);
      } else {
        this.error(data.message, code);
      }
    },
  );

  // Delete Role
  public deleteRole = this.asyncWrapper.wrap(
    { paramSchema: this.commonValidator.singleParamNumValidator() },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.deleteRole(req);
      if (data.success) {
        res.status(code).json(data);
      } else {
        this.error(data.message, code);
      }
    },
  );

  // ========================
  // ADMIN CONTROLLERS
  // ========================

  // Create Admin
  public createAdmin = this.asyncWrapper.wrap(
    { bodySchema: this.validator.createAdmin },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.createAdmin(req);
      if (data.success) {
        res.status(code).json(data);
      } else {
        this.error(data.message, code);
      }
    },
  );

  // Get All Admins
  public getAllAdmins = this.asyncWrapper.wrap(
    { querySchema: this.validator.getAdmins },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.getAllAdmins(req);
      res.status(code).json(data);
    },
  );

  // Get Single Admin
  public getSingleAdmin = this.asyncWrapper.wrap(
    { paramSchema: this.commonValidator.singleParamNumValidator() },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.getSingleAdmin(req);
      if (data.success) {
        res.status(code).json(data);
      } else {
        this.error(data.message, code);
      }
    },
  );

  // Update Admin
  public updateAdmin = this.asyncWrapper.wrap(
    {
      paramSchema: this.commonValidator.singleParamNumValidator(),
      bodySchema: this.validator.updateAdmin,
    },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.updateAdmin(req);
      if (data.success) {
        res.status(code).json(data);
      } else {
        this.error(data.message, code);
      }
    },
  );

  // Delete Admin
  public deleteAdmin = this.asyncWrapper.wrap(
    { paramSchema: this.commonValidator.singleParamNumValidator() },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.deleteAdmin(req);
      if (data.success) {
        res.status(code).json(data);
      } else {
        this.error(data.message, code);
      }
    },
  );
}
