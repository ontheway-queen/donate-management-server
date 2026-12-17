import Joi from 'joi';

export default class AdminAuditTrailValidator {
  public getAudits = Joi.object({
    source: Joi.string().valid('Admin').optional(),
    type: Joi.string().valid('CREATE', 'UPDATE', 'DELETE', 'GET').optional(),
    created_by: Joi.number().integer().optional(),
    from_date: Joi.date().iso().optional(),
    to_date: Joi.date().iso().optional(),
    filter: Joi.string().trim().optional().allow(''),
    limit: Joi.number().integer().optional(),
    skip: Joi.number().integer().optional(),
  });
}
