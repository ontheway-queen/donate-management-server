import { Router } from 'express';
import AdminProfileRouter from './routers/adminProfile.router';
import AdminAdministrationRouter from './routers/adminAdministration.router';
import AdminAuditTrailRouter from './routers/adminAuditTrail.router';
import AdminPermissionRouter from './routers/adminPermission.router';
import AdminNotificationRouter from './routers/adminNotification.router';

export default class AdminRootRouter {
  public Router = Router();
  constructor() {
    this.callRouter();
  }

  private callRouter() {
    //administration (roles & admins)
    this.Router.use('/administration', new AdminAdministrationRouter().router);

    //profile
    this.Router.use('/profile', new AdminProfileRouter().router);

    //notification
    this.Router.use('/notification', new AdminNotificationRouter().router);

    //audit-trail
    this.Router.use('/audit-trail', new AdminAuditTrailRouter().router);

    //admin permissions (modules, sub-modules)
    this.Router.use('/permission', new AdminPermissionRouter().router);
  }
}
