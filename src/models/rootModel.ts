import { Knex } from 'knex';
import { db } from '../app/database';
import CommonModel from './commonModel/commonModel';
import UserAdminModel from './adminModel/userAdmin.model';
import AuditTrailModel from './commonModel/auditTrailModel';
import NotificationModel from './commonModel/notification.model';
import AdminPermissionModel from './adminModel/adminPermission.model';

export default class Models {
  public CommonModel(trx?: Knex.Transaction) {
    return new CommonModel(trx || db);
  }

  //User Admin Model
  public userAdminModel(trx?: Knex.Transaction) {
    return new UserAdminModel(trx || db);
  }

  //Admin Permission Model
  public adminPermissionModel(trx?: Knex.Transaction) {
    return new AdminPermissionModel(trx || db);
  }

  //Audit Trail Model
  public auditTrailModel(trx?: Knex.Transaction) {
    return new AuditTrailModel(trx || db);
  }

  //Notification Model
  public notificationModel(trx?: Knex.Transaction) {
    return new NotificationModel(trx || db);
  }
}
