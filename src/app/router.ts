import { Router } from 'express';
import AuthRootRouter from '../features/auth/authRoot.router';
import AdminRootRouter from '../features/admin/adminRoot.router';
import AuthChecker from '../middleware/authChecker/authChecker';

export default class RootRouter {
  public router = Router();
  private authRootRouter = new AuthRootRouter();
  private adminRootRouter = new AdminRootRouter();

  private authChecker = new AuthChecker();
  constructor() {
    this.initRoutes();
  }

  private initRoutes() {
    // Auth feature router mounted at /api/v1/auth
    this.router.use('/auth', this.authRootRouter.Router);

    this.router.use(
      '/admin',
      this.authChecker.adminAuthChecker,
      this.adminRootRouter.Router,
    );
  }
}
