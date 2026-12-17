import Joi from 'joi';

export default class AdminProfileValidator {
  public editProfile = Joi.object({
    name: Joi.string().optional(),
    two_fa: Joi.boolean().optional(),
  });
}
