"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const abstract_router_1 = __importDefault(require("../../../abstract/abstract.router"));
const adminProfile_controller_1 = __importDefault(require("../controllers/adminProfile.controller"));
class AdminProfileRouter extends abstract_router_1.default {
    ProfileController = new adminProfile_controller_1.default();
    constructor() {
        super();
        this.callRouter();
    }
    callRouter() {
        //view profile, edit profile
        this.router
            .route('/')
            .get(this.ProfileController.getProfile)
            .patch(this.uploader.cloudUploadRaw(this.fileFolders.ADMIN_FILES), this.ProfileController.editProfile);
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
exports.default = AdminProfileRouter;
