import { Request, Response } from 'express';
import AbstractController from '../../../abstract/abstract.controller';
import AdminPermissionService from '../services/adminPermission.service';
import AdminPermissionValidator from '../utils/validators/adminPermission.validator';

export default class AdminPermissionController extends AbstractController {
  private service = new AdminPermissionService();
  private validator = new AdminPermissionValidator();

  constructor() {
    super();
  }

  /* ===================== MODULES ===================== */

  // Create Module
  public createModule = this.asyncWrapper.wrap(
    { bodySchema: this.validator.createModule },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.createModule(req);
      if (data.success) {
        res.status(code).json(data);
      } else {
        this.error(data.message, code);
      }
    },
  );

  // Get All Modules
  public getAllModules = this.asyncWrapper.wrap(
    { querySchema: this.validator.getModules },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.getAllModules(req);
      res.status(code).json(data);
    },
  );

  // Get Single Module
  public getSingleModule = this.asyncWrapper.wrap(
    { paramSchema: this.commonValidator.singleParamNumValidator() },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.getSingleModule(req);
      if (data.success) {
        res.status(code).json(data);
      } else {
        this.error(data.message, code);
      }
    },
  );

  // Update Module
  public updateModule = this.asyncWrapper.wrap(
    {
      paramSchema: this.commonValidator.singleParamNumValidator(),
      bodySchema: this.validator.updateModule,
    },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.updateModule(req);
      if (data.success) {
        res.status(code).json(data);
      } else {
        this.error(data.message, code);
      }
    },
  );

  // Delete Module
  public deleteModule = this.asyncWrapper.wrap(
    { paramSchema: this.commonValidator.singleParamNumValidator() },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.deleteModule(req);
      if (data.success) {
        res.status(code).json(data);
      } else {
        this.error(data.message, code);
      }
    },
  );

  /* ===================== SUB-MODULES ===================== */

  // Create Sub-Module
  public createSubModule = this.asyncWrapper.wrap(
    { bodySchema: this.validator.createSubModule },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.createSubModule(req);
      if (data.success) {
        res.status(code).json(data);
      } else {
        this.error(data.message, code);
      }
    },
  );

  // Get All Sub-Modules
  public getAllSubModules = this.asyncWrapper.wrap(
    { querySchema: this.validator.getSubModules },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.getAllSubModules(req);
      res.status(code).json(data);
    },
  );

  // Get Single Sub-Module
  public getSingleSubModule = this.asyncWrapper.wrap(
    { paramSchema: this.commonValidator.singleParamNumValidator() },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.getSingleSubModule(req);
      if (data.success) {
        res.status(code).json(data);
      } else {
        this.error(data.message, code);
      }
    },
  );

  // Update Sub-Module
  public updateSubModule = this.asyncWrapper.wrap(
    {
      paramSchema: this.commonValidator.singleParamNumValidator(),
      bodySchema: this.validator.updateSubModule,
    },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.updateSubModule(req);
      if (data.success) {
        res.status(code).json(data);
      } else {
        this.error(data.message, code);
      }
    },
  );

  // Delete Sub-Module
  public deleteSubModule = this.asyncWrapper.wrap(
    { paramSchema: this.commonValidator.singleParamNumValidator() },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.deleteSubModule(req);
      if (data.success) {
        res.status(code).json(data);
      } else {
        this.error(data.message, code);
      }
    },
  );
}
