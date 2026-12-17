import { Request, Response } from 'express';
import AbstractController from '../../../abstract/abstract.controller';
import AdminAuditTrailService from '../services/adminAuditTrail.service';
import AdminAuditTrailValidator from '../utils/validators/adminAuditTrail.validator';

export default class AdminAuditTrailController extends AbstractController {
  private service = new AdminAuditTrailService();
  private validator = new AdminAuditTrailValidator();

  constructor() {
    super();
  }

  // Get All Audit Trails with Filters
  public getAllAudits = this.asyncWrapper.wrap(
    { querySchema: this.validator.getAudits },
    async (req: Request, res: Response) => {
      const { code, ...data } = await this.service.getAllAudits(req);
      res.status(code).json(data);
    },
  );
}
