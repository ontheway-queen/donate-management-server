import AbstractRouter from '../../../abstract/abstract.router';
import AdminProfileController from '../controllers/adminProfile.controller';

class AdminProfileRouter extends AbstractRouter {
  private ProfileController = new AdminProfileController();

  constructor() {
    super();
    this.callRouter();
  }

  private callRouter() {
    //view profile, edit profile
    this.router
      .route('/')
      .get(this.ProfileController.getProfile)
      .patch(
        this.uploader.cloudUploadRaw(this.fileFolders.ADMIN_FILES),
        this.ProfileController.editProfile
      );

    //change password
    this.router
      .route('/change-password')
      .post(this.ProfileController.changePassword);

    this.router.route('/logout').post(this.ProfileController.logout);

    this.router
      .route('/sessions')
      .get(this.ProfileController.getSessions)
      .delete(this.ProfileController.deleteAllSession);

    this.router
      .route('/sessions/:id')
      .delete(this.ProfileController.deleteSingleSession);
  }
}

export default AdminProfileRouter;
