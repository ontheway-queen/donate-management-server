"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const joi_1 = __importDefault(require("joi"));
dotenv_1.default.config({ path: path_1.default.resolve(__dirname, '../../.env') });
const schema = joi_1.default.object({
    PORT: joi_1.default.number().port().default(8000),
    NODE_ENV: joi_1.default.string().valid('DEV', 'TEST', 'PROD').default('DEV'),
    DB_HOST: joi_1.default.string().required(),
    DB_PORT: joi_1.default.number().port().default(5432),
    DB_USER: joi_1.default.string().required(),
    DB_PASS: joi_1.default.string().allow('').required(),
    DB_NAME: joi_1.default.string().required(),
    AWS_S3_BUCKET: joi_1.default.string().allow('').default(''),
    AWS_S3_ACCESS_KEY: joi_1.default.string().allow('').default(''),
    AWS_S3_SECRET_KEY: joi_1.default.string().allow('').default(''),
    ...Object.fromEntries(['ADMIN', 'ASSESSOR', 'USER'].flatMap((role) => ['ACCESS', 'REFRESH'].map((kind) => [
        `JWT_SECRET_${role}_${kind}`,
        joi_1.default.string().min(32).required(),
    ]))),
}).unknown(true);
const result = schema.validate(process.env, { abortEarly: false });
if (result.error)
    throw new Error(`Invalid configuration: ${result.error.message}`);
const config = result.value;
const secrets = ['ADMIN', 'ASSESSOR', 'USER'].flatMap((r) => ['ACCESS', 'REFRESH'].map((k) => config[`JWT_SECRET_${r}_${k}`]));
if (new Set(secrets).size !== secrets.length ||
    secrets.some((s) => s.startsWith('REPLACE_')))
    throw new Error('JWT secrets must be unique random values');
exports.default = config;
