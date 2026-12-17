import AbstractRouter from '../../../abstract/abstract.router';
import AdminPermissionController from '../controllers/adminPermission.controller';

export default class AdminPermissionRouter extends AbstractRouter {
  private controller = new AdminPermissionController();

  constructor() {
    super();
    this.callRouter();
  }

  private callRouter() {
    /* ===================== MODULES ===================== */
    this.router
      .route('/modules')
      .post(this.controller.createModule)
      .get(this.controller.getAllModules);

    this.router
      .route('/module')
      .post(this.controller.createModule)
      .get(this.controller.getAllModules);

    this.router
      .route('/modules/:id')
      .get(this.controller.getSingleModule)
      .patch(this.controller.updateModule)
      .delete(this.controller.deleteModule);

    this.router
      .route('/module/:id')
      .get(this.controller.getSingleModule)
      .patch(this.controller.updateModule)
      .delete(this.controller.deleteModule);

    /* ===================== SUB-MODULES ===================== */
    this.router
      .route('/sub-modules')
      .post(this.controller.createSubModule)
      .get(this.controller.getAllSubModules);

    this.router
      .route('/sub-module')
      .post(this.controller.createSubModule)
      .get(this.controller.getAllSubModules);

    this.router
      .route('/sub-modules/:id')
      .get(this.controller.getSingleSubModule)
      .patch(this.controller.updateSubModule)
      .delete(this.controller.deleteSubModule);

    this.router
      .route('/sub-module/:id')
      .get(this.controller.getSingleSubModule)
      .patch(this.controller.updateSubModule)
      .delete(this.controller.deleteSubModule);
  }
}
