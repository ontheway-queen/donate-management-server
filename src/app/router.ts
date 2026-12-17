import { Router } from 'express';
import AuthRootRouter from '../features/auth/authRoot.router';

export default class RootRouter {
  public router = Router();
  private authRootRouter = new AuthRootRouter();

  constructor() {
    this.initRoutes();
  }

  private initRoutes() {
    // Auth feature router mounted at /api/v1/auth
    this.router.use('/auth', this.authRootRouter.Router);
  }
}
