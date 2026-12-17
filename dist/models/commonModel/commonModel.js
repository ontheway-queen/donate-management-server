"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const projectConstants_1 = require("../../utils/constants/projectConstants");
const schema_1 = __importDefault(require("../../utils/miscellaneous/schema"));
class CommonModel extends schema_1.default {
    db;
    constructor(db) {
        super();
        this.db = db;
    }
    // get otp
    async getOTP(payload) {
        const check = await this.db('email_otp')
            .withSchema(this.DBO_SCHEMA)
            .select('id', 'hashed_otp as otp', 'tried')
            .andWhere('email', payload.email)
            .andWhere('type', payload.type)
            .andWhere('matched', 0)
            .andWhereRaw(`"create_date" + interval '${projectConstants_1.OTP_DEFAULT_EXPIRY} minutes' > NOW()`)
            .andWhere((qb) => {
            if (payload.agency_id) {
                qb.andWhere('agency_id', payload.agency_id);
            }
        });
        return check;
    }
    // insert OTP
    async insertOTP(payload) {
        return await this.db('email_otp')
            .withSchema(this.DBO_SCHEMA)
            .insert(payload);
    }
    // update otp
    async updateOTP(payload, where) {
        return await this.db('email_otp')
            .withSchema(this.DBO_SCHEMA)
            .update(payload)
            .where('id', where.id)
            .andWhere((qb) => {
            if (where.agency_id) {
                qb.andWhere('agency_id', where.agency_id);
            }
        });
    }
    // insert auth session
    async insertAuthSessions(payload) {
        return await this.db('auth_sessions')
            .withSchema(this.DBO_SCHEMA)
            .insert(payload, 'id');
    }
    // update auth session
    async updateAuthSessions(payload, query) {
        if (!query.id && !query.user_id) {
            throw new Error('updateAuthSessions must specify at least id or user_id');
        }
        return await this.db('auth_sessions')
            .withSchema(this.DBO_SCHEMA)
            .update(payload)
            .where((qb) => {
            qb.andWhere('user_type', query.user_type);
            if (query.id) {
                qb.andWhere('id', query.id);
            }
            if (query.user_id) {
                qb.andWhere('user_id', query.user_id);
            }
        });
    }
    // get auth session
    async getAuthSessions(query) {
        return await this.db('auth_sessions')
            .withSchema(this.DBO_SCHEMA)
            .select('*')
            .where((qb) => {
            qb.andWhere('user_type', query.user_type);
            if (query.user_id) {
                qb.andWhere('user_id', query.user_id);
            }
            if (query.id) {
                qb.andWhere('id', query.id);
            }
            if (query.is_revoked !== undefined) {
                qb.andWhere('is_revoked', query.is_revoked);
            }
            if (query.expired !== undefined) {
                if (query.expired) {
                    qb.andWhere('expires_at', '<=', this.db.fn.now());
                }
                else {
                    qb.andWhere('expires_at', '>', this.db.fn.now());
                }
            }
        })
            .orderBy('expires_at', 'desc');
    }
    // get session with user admin
    async getSessionWithUserAdmin(query) {
        return await this.db('dbo.auth_sessions AS aus')
            .select('aus.*', 'ua.username', 'ua.name', 'ua.phone_number', 'ua.role_id', 'ua.photo', 'ua.email', 'ua.status', 'ua.is_main_user', 'ua.socket_id', 'ua.two_fa')
            .leftJoin('admin.user_admin AS ua', 'aus.user_id', 'ua.id')
            .where((qb) => {
            qb.andWhere('aus.user_type', 'Admin');
            if (query.is_revoked !== undefined) {
                qb.andWhere('aus.is_revoked', query.is_revoked);
            }
            if (query.session_id) {
                qb.andWhere('aus.id', query.session_id);
            }
            if (query.expired !== undefined) {
                if (query.expired) {
                    qb.andWhere('aus.expires_at', '<=', this.db.fn.now());
                }
                else {
                    qb.andWhere('aus.expires_at', '>', this.db.fn.now());
                }
            }
        })
            .first();
    }
    // get session with user employee
    async getSessionWithUserEmployee(query) {
        return await this.db('dbo.auth_sessions AS aus')
            .select('aus.*', 'ue.username', 'ue.name', 'ue.phone_number', 'ue.photo', 'ue.email', 'ue.status', 'ue.two_fa', 'ue.socket_id')
            .leftJoin('employee.user_employee AS ue', 'aus.user_id', 'ue.id')
            .where((qb) => {
            qb.andWhere('aus.user_type', 'Employee');
            if (query.is_revoked !== undefined) {
                qb.andWhere('aus.is_revoked', query.is_revoked);
            }
            if (query.session_id) {
                qb.andWhere('aus.id', query.session_id);
            }
            if (query.expired !== undefined) {
                if (query.expired) {
                    qb.andWhere('aus.expires_at', '<=', this.db.fn.now());
                }
                else {
                    qb.andWhere('aus.expires_at', '>', this.db.fn.now());
                }
            }
        })
            .first();
    }
    // delete auth session
    async deleteAuthSessions({ user_type, id, user_id, not_id, }) {
        return await this.db('auth_sessions')
            .withSchema(this.DBO_SCHEMA)
            .delete()
            .where((qb) => {
            qb.andWhere('user_type', user_type);
            if (id) {
                qb.andWhere('id', id);
            }
            if (not_id) {
                qb.andWhereNot('id', not_id);
            }
            if (user_id) {
                qb.andWhere('user_id', user_id);
            }
        });
    }
    // insert Last no
    async insertLastNo(payload) {
        return await this.db('last_no').withSchema(this.DBO_SCHEMA).insert(payload);
    }
    // Get last no
    async getLastNo(payload) {
        return await this.db('last_no')
            .withSchema(this.DBO_SCHEMA)
            .select('*')
            .where('type', payload.type)
            .first();
    }
    // Update last no
    async updateLastNo(payload, where) {
        return await this.db('last_no')
            .withSchema(this.DBO_SCHEMA)
            .update(payload)
            .where('type', where.type);
    }
    // insert Media Files
    async insertMediaFiles(payload) {
        return await this.db('media_files')
            .withSchema(this.DBO_SCHEMA)
            .insert(payload, 'id');
    }
    // get single Media File
    async getSingleMediaFile(id) {
        return await this.db('media_files')
            .withSchema(this.DBO_SCHEMA)
            .where({ id })
            .first();
    }
    // delete Media File
    async deleteMediaFile(id) {
        return await this.db('media_files')
            .withSchema(this.DBO_SCHEMA)
            .where({ id })
            .delete();
    }
    // get Media Files
    async getMediaFiles(payload) {
        const { limit, skip, search } = payload;
        const qb = this.db('media_files').withSchema(this.DBO_SCHEMA).select('*');
        if (search) {
            qb.where((builder) => {
                builder
                    .whereILike('title', `%${search}%`)
                    .orWhereILike('description', `%${search}%`)
                    .orWhereILike('file_type', `%${search}%`);
            });
        }
        if (limit) {
            qb.limit(limit);
        }
        if (skip) {
            qb.offset(skip);
        }
        return await qb.orderBy('id', 'desc');
    }
}
exports.default = CommonModel;
