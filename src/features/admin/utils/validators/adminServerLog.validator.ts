import Joi from 'joi';

export default class AdminServerLogValidator {
  public getLogs = Joi.object({
    skip: Joi.number().optional(),
    limit: Joi.number().optional(),
    date: Joi.date().raw().optional(),
    from_date: Joi.date().raw().optional(),
    to_date: Joi.date().raw().optional(),
    method: Joi.string().optional(),
    status: Joi.string().optional(),
    user_type: Joi.string().optional(),
    search: Joi.string().optional().allow('', null),
    route: Joi.string().optional().allow('', null),
    min_latency: Joi.number().optional(),
    max_latency: Joi.number().optional(),
    sort: Joi.string().optional(),
    sort_by: Joi.string().valid('timestamp', 'latency', 'status').optional(),
    sort_order: Joi.string().valid('desc', 'asc').optional(),
  });
}
