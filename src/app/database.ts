import knex from 'knex';
import config from '../config/config';

const createDbConnection = (): knex.Knex => {
  return knex({
    client: 'pg',
    connection: {
      host: config.DB_HOST,
      port: config.DB_PORT,
      user: config.DB_USER,
      password: config.DB_PASS,
      database: config.DB_NAME,
    },
    pool: {
      min: 2,
      max: 20,
    },
  });
};

export const db = createDbConnection();
