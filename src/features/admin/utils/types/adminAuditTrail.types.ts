import {
  TAuditTrailSource,
  TAuditTrailType,
} from '../../../../utils/modelTypes/commonModelTypes/auditTrailModel.types';

export interface IGetAdminAuditTrailReqQuery {
  source?: TAuditTrailSource;
  type?: TAuditTrailType;
  created_by?: number | string;
  from_date?: string;
  to_date?: string;
  filter?: string;
  limit?: number | string;
  skip?: number | string;
}
