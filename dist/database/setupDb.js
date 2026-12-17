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
      CREATE SCHEMA IF NOT EXISTS admin;
      CREATE SCHEMA IF NOT EXISTS public;
    `);
        console.log('✓ Schemas "dbo", "admin", "public" initialized.');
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
        await createEnumType('type_user', ['Admin', 'Employee', 'Assessor', 'Customer']);
        await createEnumType('type_audit_trail', ['CREATE', 'UPDATE', 'DELETE', 'GET']);
        await createEnumType('type_audit_trail_source', ['Admin', 'Employee']);
        await createEnumType('type_email_otp', ['reset_admin', 'verify_admin', 'reset_employee', 'verify_employee']);
        await createEnumType('type_job', ['Call', 'Task', 'Meeting', 'Project Task', 'Other']);
        await createEnumType('type_job_status', ['Scheduled', 'Done', 'Failed', 'Cancelled']);
        await createEnumType('notification_type', ['Notice', 'Project', 'Call', 'Task', 'Meeting', 'Project Task', 'Evaluation', 'Sales Code']);
        await createEnumType('audience_type', ['All', 'Specific', 'Team']);
        await createEnumType('last_no_type', [
            'M360-EMP', 'M360-CUS', 'M360-PDT', 'M360-PRO', 'M360-AG',
            'M360-MEL', 'M360-MPY', 'M360-LR', 'M360-INV-ITEM', 'M360-INV-AST', 'M360-SC'
        ]);
        await createEnumType('status_type', ['Pending', 'Approved', 'Rejected']);
        console.log('✓ Custom PostgreSQL enum types verified.');
        console.log('\n⚡ [4/4] Creating database tables and indexes...');
        // 1. DBO Tables
        await targetClient.query(`
      -- DBO: Auth Sessions
      CREATE TABLE IF NOT EXISTS dbo.auth_sessions (
        id VARCHAR(255) PRIMARY KEY,
        user_id INTEGER NOT NULL,
        user_type dbo.type_user NOT NULL,
        refresh_token_hash TEXT NOT NULL,
        user_agent VARCHAR(255),
        ip_address VARCHAR(255),
        location VARCHAR(255),
        device VARCHAR(255),
        is_revoked BOOLEAN DEFAULT FALSE,
        expires_at TIMESTAMP WITHOUT TIME ZONE NOT NULL,
        created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_dbo_auth_sessions_user ON dbo.auth_sessions (user_id, user_type);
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
        create_date TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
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
        created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS idx_dbo_audit_trail_created ON dbo.audit_trail (created_by, source);

      -- DBO: Announcements
      CREATE TABLE IF NOT EXISTS dbo.announcements (
        id SERIAL PRIMARY KEY,
        announcement VARCHAR NOT NULL,
        status BOOLEAN NOT NULL DEFAULT TRUE
      );

      -- DBO: Cron Jobs
      CREATE TABLE IF NOT EXISTS dbo.cron_jobs (
        id SERIAL PRIMARY KEY,
        job_id VARCHAR NOT NULL,
        status dbo.type_job_status NOT NULL DEFAULT 'Scheduled',
        publish_date TIMESTAMP WITHOUT TIME ZONE NOT NULL,
        type dbo.type_job NOT NULL,
        created_by INTEGER NOT NULL,
        ref_id INTEGER NOT NULL,
        data JSON,
        created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      -- DBO: Error Logs
      CREATE TABLE IF NOT EXISTS dbo.error_logs (
        id SERIAL PRIMARY KEY,
        level VARCHAR(20) NOT NULL,
        message TEXT NOT NULL,
        stack_trace TEXT,
        source VARCHAR(20),
        user_id INTEGER,
        url VARCHAR(2083),
        http_method VARCHAR(10),
        metadata JSON,
        created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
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
        target_audience dbo.audience_type,
        source dbo.type_audit_trail_source,
        created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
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
    `);
        // 2. ADMIN Tables
        await targetClient.query(`
      -- ADMIN: Roles
      CREATE TABLE IF NOT EXISTS admin.roles (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL,
        description VARCHAR,
        created_by INTEGER,
        status BOOLEAN DEFAULT TRUE,
        is_main_role BOOLEAN DEFAULT FALSE,
        create_date TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      -- ADMIN: Modules
      CREATE TABLE IF NOT EXISTS admin.modules (
        id SERIAL PRIMARY KEY,
        name VARCHAR NOT NULL,
        key VARCHAR UNIQUE NOT NULL,
        icon VARCHAR,
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_standalone BOOLEAN DEFAULT FALSE,
        status BOOLEAN DEFAULT TRUE,
        route_path VARCHAR,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      -- ADMIN: Sub Modules
      CREATE TABLE IF NOT EXISTS admin.sub_modules (
        id SERIAL PRIMARY KEY,
        module_id INTEGER NOT NULL,
        name VARCHAR(100) NOT NULL,
        key VARCHAR(100) NOT NULL,
        route_path VARCHAR(200),
        sort_order INTEGER DEFAULT 0,
        status BOOLEAN NOT NULL DEFAULT TRUE,
        icon VARCHAR,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      -- ADMIN: Role Permissions
      CREATE TABLE IF NOT EXISTS admin.role_permissions (
        id SERIAL PRIMARY KEY,
        role_id INTEGER NOT NULL,
        module_id INTEGER,
        sub_module_id INTEGER,
        read BOOLEAN NOT NULL DEFAULT FALSE,
        write BOOLEAN NOT NULL DEFAULT FALSE,
        update BOOLEAN NOT NULL DEFAULT FALSE,
        delete BOOLEAN NOT NULL DEFAULT FALSE
      );
      CREATE INDEX IF NOT EXISTS idx_admin_role_perm ON admin.role_permissions (role_id);

      -- ADMIN: User Admin
      CREATE TABLE IF NOT EXISTS admin.user_admin (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        phone_number VARCHAR(20) NOT NULL,
        photo VARCHAR(255),
        role_id INTEGER NOT NULL,
        status BOOLEAN DEFAULT TRUE,
        created_by INTEGER,
        create_date TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        is_main_user BOOLEAN NOT NULL DEFAULT FALSE,
        socket_id VARCHAR(255),
        two_fa BOOLEAN DEFAULT TRUE,
        is_online BOOLEAN NOT NULL DEFAULT FALSE
      );
      CREATE INDEX IF NOT EXISTS idx_admin_user_email ON admin.user_admin (email);
      CREATE INDEX IF NOT EXISTS idx_admin_user_username ON admin.user_admin (username);

      -- ADMIN: Workspace
      CREATE TABLE IF NOT EXISTS admin.workspace (
        id SERIAL PRIMARY KEY,
        name VARCHAR NOT NULL,
        key VARCHAR UNIQUE NOT NULL,
        icon VARCHAR,
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_standalone BOOLEAN DEFAULT FALSE,
        status BOOLEAN DEFAULT TRUE,
        route_path VARCHAR,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
        console.log('✓ All tables and indexes verified successfully.');
        // Seed default roles if table empty
        const checkRoles = await targetClient.query(`SELECT COUNT(*) as count FROM admin.roles;`);
        if (Number(checkRoles.rows[0].count) === 0) {
            console.log('➜ Seeding initial default roles...');
            await targetClient.query(`
        INSERT INTO admin.roles (name, description, status, is_main_role)
        VALUES 
          ('Super Admin', 'Full unrestricted system administrative access', true, true),
          ('Admin', 'Standard administrative access', true, false);
      `);
            console.log('✓ Initial roles ("Super Admin", "Admin") seeded.');
        }
        console.log('\n======================================================');
        console.log('🎉 Database and schema initialization complete!');
        console.log(`Database : ${DB_NAME}`);
        console.log('Schemas  : dbo, admin, public');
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
