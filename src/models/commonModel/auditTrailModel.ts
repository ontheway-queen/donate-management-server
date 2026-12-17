import { TDB } from '../../utils/common/commonTypes';
import { DATA_LIMIT } from '../../utils/constants/projectConstants';
import Schema from '../../utils/miscellaneous/schema';
import {
  IAuditTrailData,
  ICreateAuditTrail,
  IGetAuditTrailFilter,
} from '../../utils/modelTypes/commonModelTypes/auditTrailModel.types';

export * from '../../utils/modelTypes/commonModelTypes/auditTrailModel.types';

export default class AuditTrailModel extends Schema {
  private db: TDB;

  constructor(db: TDB) {
    super();
    this.db = db;
  }

  // Create Audit Trail Record
  public async createAudit(
    payload: ICreateAuditTrail,
  ): Promise<{ id: number }[]> {
    return await this.db('audit_trail')
      .withSchema(this.DBO_SCHEMA)
      .insert(payload, 'id');
  }

  // Get Audit Trail Records with Filters and Pagination
  public async getAudits(
    filter: IGetAuditTrailFilter,
  ): Promise<{ data: IAuditTrailData[]; total: number }> {
    const {
      created_by,
      source,
      type,
      from_date,
      to_date,
      filter: searchFilter,
      limit,
      skip,
      with_total,
    } = filter;

    const query = this.db('audit_trail as at')
      .withSchema(this.DBO_SCHEMA)
      .joinRaw(
        `left join ${this.ADMIN_SCHEMA}.user_admin as ua on at.created_by = ua.id AND at.source = ?`,
        ['Admin'],
      )
      .where((qb) => {
        if (created_by) {
          qb.andWhere('at.created_by', created_by);
        }
        if (source) {
          qb.andWhere('at.source', source);
        }
        if (type) {
          qb.andWhere('at.type', type);
        }
        if (from_date && to_date) {
          qb.andWhereBetween('at.created_at', [from_date, to_date]);
        } else if (from_date) {
          qb.andWhere('at.created_at', '>=', from_date);
        } else if (to_date) {
          qb.andWhere('at.created_at', '<=', to_date);
        }
        if (searchFilter) {
          qb.andWhere((sqb) => {
            sqb
              .whereILike('at.details', `%${searchFilter.trim()}%`)
              .orWhereILike('ue.name', `%${searchFilter.trim()}%`);
          });
        }
      });

    const data = await query
      .clone()
      .select(
        'at.*',
        this.db.raw('COALESCE(ue.name) as creator_name'),
        this.db.raw('COALESCE(ue.email) as creator_email'),
        'ue.employee_id as creator_employee_code',
      )
      .orderBy('at.id', 'desc')
      .limit(limit || DATA_LIMIT)
      .offset(skip || 0);

    let total = 0;
    if (with_total) {
      total = await query
        .clone()
        .countDistinct('at.id as total')
        .first()
        .then((res: any) => (res ? Number(res.total) : 0));
    }

    return { data, total };
  }
}
