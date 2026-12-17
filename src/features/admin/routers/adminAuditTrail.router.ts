import AbstractRouter from '../../../abstract/abstract.router';
import AdminAuditTrailController from '../controllers/adminAuditTrail.controller';

export default class AdminAuditTrailRouter extends AbstractRouter {
  private controller = new AdminAuditTrailController();

  constructor() {
    super();
    this.callRouter();
  }

  public callRouter() {
    // GET / - Get All Audit Trails with Filters
    this.router.route('/').get(this.controller.getAllAudits);
  }
}
