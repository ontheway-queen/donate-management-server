import dotenv from 'dotenv';
import path from 'path';
import Joi from 'joi';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const schema = Joi.object({
  PORT: Joi.number().port().default(8000),
  NODE_ENV: Joi.string().valid('DEV', 'TEST', 'PROD').default('DEV'),
  DB_HOST: Joi.string().required(),
  DB_PORT: Joi.number().port().default(5432),
  DB_USER: Joi.string().required(),
  DB_PASS: Joi.string().allow('').required(),
  DB_NAME: Joi.string().required(),
  AWS_S3_BUCKET: Joi.string().allow('').default(''),
  AWS_S3_ACCESS_KEY: Joi.string().allow('').default(''),
  AWS_S3_SECRET_KEY: Joi.string().allow('').default(''),
  ...Object.fromEntries(
    ['ADMIN', 'ASSESSOR', 'USER'].flatMap((role) =>
      ['ACCESS', 'REFRESH'].map((kind) => [
        `JWT_SECRET_${role}_${kind}`,
        Joi.string().min(32).required(),
      ]),
    ),
  ),
}).unknown(true);

const result = schema.validate(process.env, { abortEarly: false });

if (result.error)
  throw new Error(`Invalid configuration: ${result.error.message}`);
const config = result.value as {
  PORT: number;
  NODE_ENV: string;
  DB_HOST: string;
  DB_PORT: number;
  DB_USER: string;
  DB_PASS: string;
  DB_NAME: string;
  AWS_S3_BUCKET: string;
  AWS_S3_ACCESS_KEY: string;
  AWS_S3_SECRET_KEY: string;
} & Record<string, string>;
const secrets = ['ADMIN', 'ASSESSOR', 'USER'].flatMap((r) =>
  ['ACCESS', 'REFRESH'].map((k) => config[`JWT_SECRET_${r}_${k}`]),
);
if (
  new Set(secrets).size !== secrets.length ||
  secrets.some((s) => s.startsWith('REPLACE_'))
)
  throw new Error('JWT secrets must be unique random values');

export default config;
