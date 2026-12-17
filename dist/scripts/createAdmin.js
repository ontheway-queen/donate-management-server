"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const drizzle_orm_1 = require("drizzle-orm");
const lib_1 = __importDefault(require("../utils/lib/lib"));
const database_1 = require("../app/database");
const schema_1 = require("../database/schema");
dotenv_1.default.config({ path: path_1.default.resolve(__dirname, '../../.env') });
async function createAdmin() {
    const name = process.env.ADMIN_NAME || process.argv[2] || 'System Administrator';
    const email = (process.env.ADMIN_EMAIL || process.argv[3] || 'admin@example.com').toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD || process.argv[4] || 'Admin@123456';
    const phoneNumber = process.env.ADMIN_PHONE || '0123456789';
    console.log('⚡ Initializing Administrator Account Creation...');
    console.log(`➜ Name: ${name}`);
    console.log(`➜ Email: ${email}`);
    try {
        // 1. Check if user already exists
        const [existing] = await database_1.db
            .select()
            .from(schema_1.userAdmin)
            .where((0, drizzle_orm_1.eq)(schema_1.userAdmin.email, email))
            .limit(1);
        if (existing) {
            console.log(`ℹ️ An administrator with email "${email}" already exists (ID: ${existing.id}).`);
            return;
        }
        // 2. Ensure Super Admin role exists
        let [role] = await database_1.db
            .select({ id: schema_1.roles.id })
            .from(schema_1.roles)
            .where((0, drizzle_orm_1.eq)(schema_1.roles.name, 'Super Admin'))
            .limit(1);
        if (!role) {
            console.log('➜ Creating "Super Admin" role...');
            const [newRole] = await database_1.db
                .insert(schema_1.roles)
                .values({
                name: 'Super Admin',
                description: 'Full unrestricted system access',
                status: true,
                is_main_role: true,
            })
                .returning({ id: schema_1.roles.id });
            role = newRole;
        }
        // 3. Hash password
        const password_hash = await lib_1.default.hashValue(password);
        const username = lib_1.default.generateUsername(name);
        // 4. Insert admin user
        const [inserted] = await database_1.db
            .insert(schema_1.userAdmin)
            .values({
            username,
            name,
            email,
            password_hash,
            phone_number: phoneNumber,
            role_id: role.id,
            status: true,
            is_main_user: true,
            two_fa: false,
            is_online: false,
        })
            .returning({ id: schema_1.userAdmin.id });
        console.log('\n======================================================');
        console.log('🎉 Administrator created successfully!');
        console.log(`Admin ID : ${inserted.id}`);
        console.log(`Username : ${username}`);
        console.log(`Email    : ${email}`);
        console.log(`Role ID  : ${role.id} (Super Admin)`);
        console.log('======================================================\n');
    }
    catch (err) {
        console.error('❌ Failed to create administrator:', err.message);
        process.exit(1);
    }
    finally {
        await database_1.pool.end();
    }
}
createAdmin();
