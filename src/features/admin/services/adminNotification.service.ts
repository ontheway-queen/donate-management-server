import { Request } from 'express';
import AbstractServices from '../../../abstract/abstract.service';

export default class AdminNotificationService extends AbstractServices {
  constructor() {
    super();
  }

  /* ===================== GET NOTIFICATIONS FOR ADMIN ===================== */
  public async getNotification(req: Request) {
    const { user_id, create_date } = req.admin;

    const notificationModel = this.Model.notificationModel();

    const data = await notificationModel.getAllNotification({
      user_id,
      user_created_at: create_date,
      source: 'Admin',
    });

    return {
      success: true,
      code: this.StatusCode.HTTP_OK,
      message: this.ResMsg.HTTP_OK,
      data,
    };
  }

  /* ===================== READ SINGLE NOTIFICATION ===================== */
  public async readNotification(req: Request) {
    const { user_id } = req.admin;
    const notification_id = Number(req.params.id);

    const notificationModel = this.Model.notificationModel();

    await notificationModel.markAsRead({
      notification_id,
      user_id,
    });

    return {
      success: true,
      code: this.StatusCode.HTTP_OK,
      message: 'Notification marked as read successfully',
    };
  }

  /* ===================== MARK ALL AS READ ===================== */
  public async markAllReadNotification(req: Request) {
    const { user_id, create_date } = req.admin;

    const notificationModel = this.Model.notificationModel();

    await notificationModel.markAllAsRead({
      user_id,
      user_created_at: create_date,
      source: 'Admin',
    });

    return {
      success: true,
      code: this.StatusCode.HTTP_OK,
      message: 'All notifications marked as read successfully',
    };
  }
}
