import { TTransaction } from '../utils/common/commonTypes';
import { db } from '../app/database';
import CommonModel from './commonModel/commonModel';
import AuditTrailModel from './commonModel/auditTrailModel';
import NotificationModel from './commonModel/notification.model';

export default class Models {
  public CommonModel(trx?: TTransaction) {
    return new CommonModel(trx || db);
  }

  //Audit Trail Model
  public auditTrailModel(trx?: TTransaction) {
    return new AuditTrailModel(trx || db);
  }

  //Notification Model
  public notificationModel(trx?: TTransaction) {
    return new NotificationModel(trx || db);
  }
}
