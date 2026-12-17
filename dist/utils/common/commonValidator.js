"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const joi_1 = __importDefault(require("joi"));
class CommonValidator {
    //single param number validator
    singleParamNumValidator = (idFieldName = 'id') => {
        const schemaObject = {};
        schemaObject[idFieldName] = joi_1.default.number()
            .max(2147483647)
            .integer()
            .positive()
            .messages({
            'number.max': `${idFieldName} must be less than or equal to 2147483647`,
            'number.integer': `${idFieldName} must be an integer`,
            'number.base': `${idFieldName} must be a number`,
            'number.positive': `${idFieldName} must be a positive number`,
            'any.required': `${idFieldName} is required`,
        })
            .required();
        return joi_1.default.object(schemaObject);
    };
    // single param string validator
    singleParamStringValidator = (idFieldName = 'id') => {
        const schemaObject = {};
        schemaObject[idFieldName] = joi_1.default.string().required();
        return joi_1.default.object(schemaObject);
    };
    // multiple params number validator
    multipleParamsNumValidator(fields) {
        const schemaObject = {};
        fields.forEach((item) => {
            schemaObject[item] = joi_1.default.number()
                .required()
                .max(2147483647)
                .integer()
                .positive()
                .messages({
                'number.max': `${item} must be less than or equal to 2147483647`,
                'number.integer': `${item} must be an integer`,
                'number.base': `${item} must be a number`,
                'number.positive': `${item} must be a positive number`,
                'any.required': `${item} is required`,
            });
        });
        return joi_1.default.object(schemaObject);
    }
    // multiple params string validator
    multipleParamsStringValidator(fields) {
        const schemaObject = {};
        fields.forEach((item) => {
            schemaObject[item] = joi_1.default.number().required();
        });
        return joi_1.default.object(schemaObject);
    }
    // common forget password input validator
    commonForgetPassInputValidation = joi_1.default.object({
        token: joi_1.default.string().required().messages({
            'string.base': 'Provide valid token',
            'any.required': 'Token is required',
        }),
        email: joi_1.default.string().email().trim().optional().lowercase().messages({
            'string.base': 'Provide valid email',
            'string.email': 'Provide valid email',
        }),
        password: joi_1.default.string().min(8).required().messages({
            'string.base': 'Provide valid password',
            'string.min': "Please provide valid password that's length must be min 8",
            'any.required': 'Password is required',
        }),
    });
    // common change password input validation
    changePassInputValidation = joi_1.default.object({
        old_password: joi_1.default.string().min(8).required().messages({
            'string.base': 'Provide a valid old password',
            'string.min': 'Provide a valid old password minimum length is 8',
            'any.required': 'Old password is required',
        }),
        new_password: joi_1.default.string().min(8).required().messages({
            'string.base': 'Provide a valid new password',
            'string.min': 'Provide a valid new password minimum length is 8',
            'any.required': 'New password is required',
        }),
    });
    // get country
    getCountry = joi_1.default.object({
        name: joi_1.default.string().optional(),
    });
    // get city
    getCity = joi_1.default.object({
        name: joi_1.default.string(),
        country_id: joi_1.default.number().integer(),
        city_id: joi_1.default.number().integer(),
        limit: joi_1.default.number(),
        skip: joi_1.default.number(),
    });
}
exports.default = CommonValidator;
