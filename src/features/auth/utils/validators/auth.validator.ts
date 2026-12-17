import Joi from 'joi';
export default class AuthValidator {
  // common login input validator
  public loginValidator = Joi.object({
    user_or_email: Joi.string().required().lowercase().trim(),
    password: Joi.string().min(8).max(100).trim().required().messages({
      'string.base': 'Enter valid password',
      'string.min': 'Enter valid password minimum length 8',
      'any.required': 'password is required',
    }),
  });

  public login2FAValidator = Joi.object({
    user_or_email: Joi.string().required().lowercase().trim(),
    otp: Joi.string().length(6).trim().required(),
  });

  //login with google validator
  public loginWithGoogleValidator = Joi.object({
    accessToken: Joi.string().required(),
    image: Joi.string().optional(),
    name: Joi.string().min(1).max(255).required().trim(),
    email: Joi.string().email().lowercase().trim().min(1).max(255).required(),
  });

  // reset password validator
  public resetPasswordValidator = Joi.object({
    token: Joi.string().required(),
    password: Joi.string().min(8).max(100).required().trim(),
  });
}
