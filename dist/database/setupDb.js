"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const pg_1 = require("pg");
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
dotenv_1.default.config({ path: path_1.default.resolve(__dirname, '../../.env') });
const { DB_HOST = '127.0.0.1', DB_PORT = '5432', DB_USER = 'postgres', DB_PASS = 'postgres', DB_NAME = 'uk_fire_safety', } = process.env;
async function createDatabaseIfNotExists() {
    console.log('⚡ [1/4] Checking PostgreSQL server connection...');
    const maintenanceClient = new pg_1.Client({
        host: DB_HOST,
        port: Number(DB_PORT),
        user: DB_USER,
        password: DB_PASS,
        database: 'postgres', // Connect to default maintenance database first
    });
    try {
        await maintenanceClient.connect();
        console.log(`✓ Connected to PostgreSQL maintenance database at ${DB_HOST}:${DB_PORT}`);
        // Check if target database exists
        const checkDbRes = await maintenanceClient.query(`SELECT 1 FROM pg_database WHERE datname = $1;`, [DB_NAME]);
        if (checkDbRes.rows.length === 0) {
            console.log(`➜ Target database "${DB_NAME}" does not exist. Creating...`);
            // CREATE DATABASE cannot be executed inside a prepared transaction block, so run directly with escaped identifier
            await maintenanceClient.query(`CREATE DATABASE "${DB_NAME.replace(/"/g, '""')}";`);
            console.log(`✓ Database "${DB_NAME}" created successfully! 🎉`);
        }
        else {
            console.log(`✓ Database "${DB_NAME}" already exists.`);
        }
    }
    catch (error) {
        console.error('❌ Failed to connect to PostgreSQL or create database:', error.message);
        throw error;
    }
    finally {
        await maintenanceClient.end();
    }
}
async function createSchemasAndTables() {
    console.log(`\n⚡ [2/4] Connecting to target database "${DB_NAME}"...`);
    const targetClient = new pg_1.Client({
        host: DB_HOST,
        port: Number(DB_PORT),
        user: DB_USER,
        password: DB_PASS,
        database: DB_NAME,
    });
    try {
        await targetClient.connect();
        console.log(`✓ Connected to "${DB_NAME}".`);
        console.log('\n⚡ [3/4] Creating schemas and custom types...');
        await targetClient.query(`
      CREATE SCHEMA IF NOT EXISTS dbo;
      CREATE SCHEMA IF NOT EXISTS public;
    `);
        console.log('✓ Schemas "dbo", "public" initialized.');
        // Helper to safely create an enum type if not exists
        const createEnumType = async (typeName, values) => {
            const check = await targetClient.query(`
        SELECT 1 FROM pg_type t 
        JOIN pg_namespace n ON n.oid = t.typnamespace
        WHERE n.nspname = 'dbo' AND t.typname = $1;
      `, [typeName]);
            if (check.rows.length === 0) {
                const valList = values.map((v) => `'${v.replace(/'/g, "''")}'`).join(', ');
                await targetClient.query(`CREATE TYPE dbo.${typeName} AS ENUM (${valList});`);
            }
        };
        await createEnumType('type_user', ['ADMIN', 'DONOR', 'STUDENT', 'TEACHER']);
        await createEnumType('type_audit_trail', ['CREATE', 'UPDATE', 'DELETE', 'GET']);
        await createEnumType('type_audit_trail_source', ['ADMIN', 'DONOR', 'STUDENT', 'TEACHER', 'PUBLIC']);
        await createEnumType('type_email_otp', ['reset_admin', 'verify_admin', 'reset_employee', 'verify_employee']);
        await createEnumType('type_job', ['CLEAN_API_LOGS', 'CLEAN_AUDIT_LOGS', 'CLEAN_ERROR_LOGS']);
        await createEnumType('type_job_status', ['SCHEDULED', 'DONE', 'FAILED', 'CANCELLED']);
        await createEnumType('notification_type', ['REMINDER']);
        await createEnumType('audience_type', ['ALL', 'ADMIN', 'DONOR', 'STUDENT', 'TEACHER']);
        await createEnumType('last_no_type', ['D-TEA', 'D-UNI', 'D-DON', 'D-STU', 'D-ADM']);
        await createEnumType('status_type', ['PENDING', 'APPROVED', 'REJECTED']);
        console.log('✓ Custom PostgreSQL enum types verified.');
        console.log('\n⚡ [4/4] Creating database tables and indexes...');
        // 1. DBO Tables
        await targetClient.query(`
      -- DBO: Users
      CREATE TABLE IF NOT EXISTS dbo.users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) NOT NULL,
        password VARCHAR(255) NOT NULL,
        user_type dbo.type_user NOT NULL,
        name VARCHAR(255) NOT NULL,
        phone VARCHAR(20),
        photo VARCHAR(255),
        address VARCHAR(255),
        is_active BOOLEAN DEFAULT TRUE,
        created_by INTEGER REFERENCES dbo.users(id),
        created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
      );

      -- DBO: Auth Sessions
      CREATE TABLE IF NOT EXISTS dbo.auth_sessions (
        id VARCHAR(255) PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES dbo.users(id),
        refresh_token_hash TEXT NOT NULL,
        user_agent VARCHAR(255),
        ip_address VARCHAR(255),
        location VARCHAR(255),
        device VARCHAR(255),
        is_revoked BOOLEAN DEFAULT FALSE,
        expires_at TIMESTAMP WITHOUT TIME ZONE NOT NULL,
        created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_dbo_auth_sessions_user ON dbo.auth_sessions (user_id);
      CREATE INDEX IF NOT EXISTS idx_dbo_auth_sessions_token ON dbo.auth_sessions (refresh_token_hash);

      -- DBO: Email OTP
      CREATE TABLE IF NOT EXISTS dbo.email_otp (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) NOT NULL,
        hashed_otp VARCHAR(255) NOT NULL,
        type dbo.type_email_otp NOT NULL,
        tried INTEGER DEFAULT 0,
        matched BOOLEAN DEFAULT FALSE,
        agency_id INTEGER,
        create_date TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_dbo_email_otp_lookup ON dbo.email_otp (email, type, matched);

      -- DBO: Audit Trail
      CREATE TABLE IF NOT EXISTS dbo.audit_trail (
        id SERIAL PRIMARY KEY,
        created_by INTEGER NOT NULL,
        type dbo.type_audit_trail NOT NULL,
        source dbo.type_audit_trail_source NOT NULL,
        details TEXT NOT NULL,
        payload JSON,
        created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_dbo_audit_trail_created ON dbo.audit_trail (created_by, source);

      -- DBO: Cron Jobs
      CREATE TABLE IF NOT EXISTS dbo.cron_jobs (
        id SERIAL PRIMARY KEY,
        job_id VARCHAR NOT NULL,
        status dbo.type_job_status NOT NULL DEFAULT 'SCHEDULED',
        publish_date TIMESTAMP WITHOUT TIME ZONE NOT NULL,
        type dbo.type_job NOT NULL,
        created_by INTEGER NOT NULL,
        ref_id INTEGER NOT NULL,
        data JSON,
        created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
      );

      -- DBO: Error Logs
      CREATE TABLE IF NOT EXISTS dbo.error_logs (
        id SERIAL PRIMARY KEY,
        level VARCHAR(20) NOT NULL,
        message TEXT NOT NULL,
        stack_trace TEXT,
        source VARCHAR(20),
        user_id INTEGER REFERENCES dbo.users(id),
        url VARCHAR(2083),
        http_method VARCHAR(10),
        metadata JSON,
        created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
      );

      -- DBO: Last Number Sequence Tracker
      CREATE TABLE IF NOT EXISTS dbo.last_no (
        id SERIAL PRIMARY KEY,
        type dbo.last_no_type UNIQUE NOT NULL,
        last_number BIGINT NOT NULL DEFAULT 1001,
        last_created TIMESTAMP WITHOUT TIME ZONE
      );

      -- DBO: Notifications
      CREATE TABLE IF NOT EXISTS dbo.notification (
        id SERIAL PRIMARY KEY,
        message VARCHAR NOT NULL,
        ref_id INTEGER,
        type dbo.notification_type,
        user_id INTEGER REFERENCES dbo.users(id),
        target_audience dbo.audience_type,
        created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW()
      );

      -- DBO: Notification User Relations
      CREATE TABLE IF NOT EXISTS dbo.notification_user (
        notification_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        is_read BOOLEAN NOT NULL DEFAULT FALSE,
        read_at TIMESTAMP WITHOUT TIME ZONE,
        PRIMARY KEY (notification_id, user_id)
      );
      CREATE INDEX IF NOT EXISTS idx_dbo_notification_user ON dbo.notification_user (user_id, is_read);

      -- DBO: Media Files
      CREATE TABLE IF NOT EXISTS dbo.media_files (
        id SERIAL PRIMARY KEY,
        url TEXT NOT NULL,
        file_type VARCHAR(100) NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
      );
    `);
        console.log('✓ All tables and indexes verified successfully.');
        console.log('\n======================================================');
        console.log('🎉 Database and schema initialization complete!');
        console.log(`Database : ${DB_NAME}`);
        console.log('Schemas  : dbo, public');
        console.log('======================================================\n');
    }
    catch (error) {
        console.error('❌ Error during schema and table initialization:', error.message);
        throw error;
    }
    finally {
        await targetClient.end();
    }
}
async function main() {
    try {
        await createDatabaseIfNotExists();
        await createSchemasAndTables();
    }
    catch (err) {
        console.error('Setup failed:', err);
        process.exit(1);
    }
}
main();
