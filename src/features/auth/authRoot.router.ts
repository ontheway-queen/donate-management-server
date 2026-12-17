import { Router } from 'express';
import AuthAdminRouter from './routers/authAdmin.router';

export default class AuthRootRouter {
  public Router = Router();

  // Router classes
  private authAdminRouter = new AuthAdminRouter();

  constructor() {
    // Admin auth routes
    this.Router.use('/admin', this.authAdminRouter.router);
  }
}
