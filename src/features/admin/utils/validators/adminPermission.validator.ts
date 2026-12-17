import Joi from 'joi';

export default class AdminPermissionValidator {
  /* ===================== MODULE VALIDATORS ===================== */
  public createModule = Joi.object({
    name: Joi.string().required().trim(),
    key: Joi.string().required().trim().lowercase(),
    icon: Joi.string().allow(null, '').optional(),
    route_path: Joi.string().allow(null, '').optional(),
    sort_order: Joi.number().integer().optional(),
    is_standalone: Joi.boolean().optional(),
    status: Joi.boolean().optional(),
  });

  public updateModule = Joi.object({
    name: Joi.string().optional().trim(),
    key: Joi.string().optional().trim().lowercase(),
    icon: Joi.string().allow(null, '').optional(),
    route_path: Joi.string().allow(null, '').optional(),
    sort_order: Joi.number().integer().optional(),
    is_standalone: Joi.boolean().optional(),
    status: Joi.boolean().optional(),
  });

  public getModules = Joi.object({
    filter: Joi.string().optional().trim(),
    status: Joi.boolean().optional(),
    is_standalone: Joi.boolean().optional(),
    with_sub_modules: Joi.boolean().optional(),
    limit: Joi.number().integer().optional(),
    skip: Joi.number().integer().optional(),
  });

  /* ===================== SUB-MODULE VALIDATORS ===================== */
  public createSubModule = Joi.object({
    module_id: Joi.number().required(),
    name: Joi.string().required().trim(),
    key: Joi.string().required().trim().lowercase(),
    icon: Joi.string().allow(null, '').optional(),
    route_path: Joi.string().allow(null, '').optional(),
    sort_order: Joi.number().integer().optional(),
    status: Joi.boolean().optional(),
  });

  public updateSubModule = Joi.object({
    module_id: Joi.number().optional(),
    name: Joi.string().optional().trim(),
    key: Joi.string().optional().trim().lowercase(),
    icon: Joi.string().allow(null, '').optional(),
    route_path: Joi.string().allow(null, '').optional(),
    sort_order: Joi.number().integer().optional(),
    status: Joi.boolean().optional(),
  });

  public getSubModules = Joi.object({
    module_id: Joi.number().optional(),
    filter: Joi.string().optional().trim(),
    status: Joi.boolean().optional(),
    limit: Joi.number().integer().optional(),
    skip: Joi.number().integer().optional(),
  });
}
