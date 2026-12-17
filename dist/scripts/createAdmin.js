"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const lib_1 = __importDefault(require("../utils/lib/lib"));
const database_1 = require("../app/database");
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
        const existing = await (0, database_1.db)('user_admin')
            .withSchema('admin')
            .where({ email })
            .first();
        if (existing) {
            console.log(`ℹ️ An administrator with email "${email}" already exists (ID: ${existing.id}).`);
            return;
        }
        // 2. Ensure Super Admin role exists
        let role = await (0, database_1.db)('roles')
            .withSchema('admin')
            .where({ name: 'Super Admin' })
            .first();
        if (!role) {
            console.log('➜ Creating "Super Admin" role...');
            const [newRole] = await (0, database_1.db)('roles')
                .withSchema('admin')
                .insert({
                name: 'Super Admin',
                description: 'Full unrestricted system access',
                status: true,
                is_main_role: true,
            }, 'id');
            role = { id: typeof newRole === 'object' ? newRole.id : newRole };
        }
        // 3. Hash password
        const password_hash = await lib_1.default.hashValue(password);
        const username = lib_1.default.generateUsername(name);
        // 4. Insert admin user
        const [inserted] = await (0, database_1.db)('user_admin')
            .withSchema('admin')
            .insert({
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
        }, 'id');
        const adminId = typeof inserted === 'object' ? inserted.id : inserted;
        console.log('\n======================================================');
        console.log('🎉 Administrator created successfully!');
        console.log(`Admin ID : ${adminId}`);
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
        await database_1.db.destroy();
    }
}
createAdmin();
