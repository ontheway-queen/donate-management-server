import { Request, Response } from 'express';
import AbstractController from '../../../abstract/abstract.controller';
import AdminServerLogService from '../services/adminServerLog.service';
import AdminServerLogValidator from '../utils/validators/adminServerLog.validator';

export default class AdminServerLogController extends AbstractController {
  private service = new AdminServerLogService();
  private validator = new AdminServerLogValidator();

  constructor() {
    super();
  }

  // 1. Dashboard Analytics API: GET /administration/server-logs/dashboard
  public getDashboard = this.asyncWrapper.wrap(
    { querySchema: this.validator.getLogs },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.getDashboardAnalytics(req);
      res.status(code).json(data);
    },
  );

  // 2. Request List Stream API: GET /administration/server-logs/requests
  public getRequestList = this.asyncWrapper.wrap(
    { querySchema: this.validator.getLogs },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.getRequestList(req);
      res.status(code).json(data);
    },
  );

  // Combined Server Logs API (Analytics + Request Stream): GET /administration/server-logs
  public getLogs = this.asyncWrapper.wrap(
    { querySchema: this.validator.getLogs },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.getLogs(req);
      res.status(code).json(data);
    },
  );

  // Single Log or Crash Details API: GET /administration/server-logs/:id
  public getSingleLog = this.asyncWrapper.wrap(
    { paramSchema: this.commonValidator.singleParamStringValidator() },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.getSingleLog(req);
      res.status(code).json(data);
    },
  );

  // 3. Reset Logs API: POST & DELETE /administration/server-logs/reset
  public resetLogs = this.asyncWrapper.wrap(
    null,
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.deleteAllLogs(req);
      res.status(code).json(data);
    },
  );
}
