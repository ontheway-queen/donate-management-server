import Joi from 'joi';

export default class AdminAdministrationValidator {
  // ========================
  // ROLE VALIDATORS
  // ========================

  public createRole = Joi.object({
    name: Joi.string().required().trim(),
    description: Joi.string().optional().trim(),
    permissions: Joi.array()
      .items(
        Joi.object({
          module_id: Joi.number().required(),
          sub_module_id: Joi.number().optional(),
          read: Joi.boolean().optional(),
          write: Joi.boolean().optional(),
          update: Joi.boolean().optional(),
          delete: Joi.boolean().optional(),
        }),
      )
      .min(1)
      .required(),
  });

  public updateRole = Joi.object({
    name: Joi.string().optional().trim(),
    description: Joi.string().optional().trim(),
    status: Joi.boolean().optional(),
    permissions: Joi.array()
      .items(
        Joi.object({
          module_id: Joi.number().optional(),
          sub_module_id: Joi.number().optional(),
          read: Joi.boolean().optional(),
          write: Joi.boolean().optional(),
          update: Joi.boolean().optional(),
          delete: Joi.boolean().optional(),
        }),
      )
      .optional(),
  });

  public getRoles = Joi.object({
    filter: Joi.string().optional().trim().allow(''),
    status: Joi.boolean().optional(),
    limit: Joi.number().optional(),
    skip: Joi.number().optional(),
  });

  // ========================
  // ADMIN VALIDATORS
  // ========================

  public createAdmin = Joi.object({
    name: Joi.string().required().trim(),
    email: Joi.string().email().required().trim().lowercase(),
    phone_number: Joi.string().trim().min(11).max(22).required(),
    password: Joi.string().min(8).required(),
    role_id: Joi.number().required(),
    two_fa: Joi.boolean().optional(),
  });

  public updateAdmin = Joi.object({
    name: Joi.string().optional().trim(),
    email: Joi.string().email().optional().trim().lowercase(),
    phone_number: Joi.string().trim().min(11).max(22).optional(),
    role_id: Joi.number().optional(),
    status: Joi.boolean().optional(),
    two_fa: Joi.boolean().optional(),
  });

  public getAdmins = Joi.object({
    filter: Joi.string().optional().trim().allow(''),
    role_id: Joi.number().optional(),
    status: Joi.string().valid('true', 'false').optional(),
    limit: Joi.string().optional(),
    skip: Joi.string().optional(),
  });
}
