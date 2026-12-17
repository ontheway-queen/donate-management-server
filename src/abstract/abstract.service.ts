import { TTransaction } from '../utils/common/commonTypes';
import { db } from '../app/database';
import Models from '../models/rootModel';
import ManageFile from '../utils/lib/manageFile';
import ResMsg from '../utils/miscellaneous/responseMessage';
import StatusCode from '../utils/miscellaneous/statusCode';
import {
  TAuditTrailSource,
  TAuditTrailType,
} from '../models/commonModel/auditTrailModel';

abstract class AbstractServices {
  protected db = db;
  protected manageFile = new ManageFile();
  protected ResMsg = ResMsg;
  protected StatusCode = StatusCode;
  protected Model = new Models();

  // Common function to insert Audit Trail Log
  public async insertAuditTrail(data: {
    created_by: number;
    type: TAuditTrailType;
    source: TAuditTrailSource;
    details: string;
    payload?: any;
    trx?: TTransaction;
  }): Promise<void> {
    try {
      const auditModel = this.Model.auditTrailModel(data.trx);
      await auditModel.createAudit({
        created_by: data.created_by,
        type: data.type,
        source: data.source,
        details: data.details,
        payload: data.payload
          ? typeof data.payload === 'string'
            ? data.payload
            : JSON.stringify(data.payload)
          : null,
      });
    } catch (err) {
      console.error('Audit trail logging failed:', err);
    }
  }
}

export default AbstractServices;
