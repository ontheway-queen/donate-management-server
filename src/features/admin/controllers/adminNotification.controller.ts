import { Request, Response } from 'express';
import AbstractController from '../../../abstract/abstract.controller';
import AdminNotificationService from '../services/adminNotification.service';

export default class AdminNotificationController extends AbstractController {
  private service = new AdminNotificationService();

  constructor() {
    super();
  }

  // Get notifications for admin (last 100)
  public getNotification = this.asyncWrapper.wrap(
    null,
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.getNotification(req);
      res.status(code).json(data);
    },
  );

  // Read single notification
  public readNotification = this.asyncWrapper.wrap(
    { paramSchema: this.commonValidator.singleParamNumValidator() },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.readNotification(req);
      res.status(code).json(data);
    },
  );

  // Mark all notifications as read
  public markAllReadNotification = this.asyncWrapper.wrap(
    null,
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.markAllReadNotification(req);
      res.status(code).json(data);
    },
  );
}
