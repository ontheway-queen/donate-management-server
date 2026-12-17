import AbstractRouter from '../../../abstract/abstract.router';
import PublicCommonController from '../controllers/publicCommon.controller';

export default class PublicCommonRouter extends AbstractRouter {
  private Controller = new PublicCommonController();
  constructor() {
    super();
    this.callRouter();
  }

  private callRouter() {}
}
