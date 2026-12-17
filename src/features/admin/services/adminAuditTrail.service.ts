import { Request } from 'express';
import AbstractServices from '../../../abstract/abstract.service';
import { IGetAdminAuditTrailReqQuery } from '../utils/types/adminAuditTrail.types';

export default class AdminAuditTrailService extends AbstractServices {
  constructor() {
    super();
  }

  /* ===================== GET ALL AUDIT TRAILS ===================== */
  public async getAllAudits(req: Request) {
    const {
      source,
      type,
      created_by,
      from_date,
      to_date,
      filter,
      limit,
      skip,
    } = req.query as unknown as IGetAdminAuditTrailReqQuery;

    const auditTrailModel = this.Model.auditTrailModel();

    const { data, total } = await auditTrailModel.getAudits({
      source,
      type,
      created_by: created_by ? Number(created_by) : undefined,
      from_date: from_date ? String(from_date) : undefined,
      to_date: to_date ? String(to_date) : undefined,
      filter: filter ? String(filter) : undefined,
      limit: limit ? Number(limit) : undefined,
      skip: skip ? Number(skip) : undefined,
      with_total: true,
    });

    return {
      success: true,
      code: this.StatusCode.HTTP_OK,
      message: this.ResMsg.HTTP_OK,
      total,
      data,
    };
  }
}
