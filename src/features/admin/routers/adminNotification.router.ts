import AbstractRouter from '../../../abstract/abstract.router';
import AdminNotificationController from '../controllers/adminNotification.controller';

export default class AdminNotificationRouter extends AbstractRouter {
  private controller = new AdminNotificationController();

  constructor() {
    super();
    this.callRouter();
  }

  public callRouter() {
    // Get notifications for admin (last 100)
    this.router.route('/').get(this.controller.getNotification);

    // Mark all notifications as read
    this.router
      .route('/read-all')
      .post(this.controller.markAllReadNotification);

    // Mark single notification as read
    this.router.route('/:id/read').post(this.controller.readNotification);
  }
}
