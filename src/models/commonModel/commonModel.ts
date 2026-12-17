import {
  IGetAuthSessionData,
  IGetAuthSessionQuery,
  IGetAuthSessionWiserUserAdminData,
  IGetAuthSessionWiserUserEmployeeData,
  IInsertAuthSessionPayload,
  IUpdateAuthSessionPayload,
  TDB,
  TUser,
} from '../../utils/common/commonTypes';
import { OTP_DEFAULT_EXPIRY } from '../../utils/constants/projectConstants';
import Schema from '../../utils/miscellaneous/schema';
import {
  IGetOTPPayload,
  IInsertOTPPayload,
} from '../../utils/modelTypes/commonModelTypes/commonModel.types';

class CommonModel extends Schema {
  private db: TDB;

  constructor(db: TDB) {
    super();
    this.db = db;
  }

  // get otp
  public async getOTP(payload: IGetOTPPayload) {
    const check = await this.db('email_otp')
      .withSchema(this.DBO_SCHEMA)
      .select('id', 'hashed_otp as otp', 'tried')
      .andWhere('email', payload.email)
      .andWhere('type', payload.type)
      .andWhere('matched', 0)
      .andWhereRaw(
        `"create_date" + interval '${OTP_DEFAULT_EXPIRY} minutes' > NOW()`,
      )
      .andWhere((qb) => {
        if (payload.agency_id) {
          qb.andWhere('agency_id', payload.agency_id);
        }
      });

    return check;
  }

  // insert OTP
  public async insertOTP(payload: IInsertOTPPayload) {
    return await this.db('email_otp')
      .withSchema(this.DBO_SCHEMA)
      .insert(payload);
  }

  // update otp
  public async updateOTP(
    payload: { tried: number; matched?: number },
    where: { id: number; agency_id?: number },
  ) {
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
  public async insertAuthSessions(payload: IInsertAuthSessionPayload) {
    return await this.db('auth_sessions')
      .withSchema(this.DBO_SCHEMA)
      .insert(payload, 'id');
  }

  // update auth session
  public async updateAuthSessions(
    payload: IUpdateAuthSessionPayload,
    query: { id?: string; user_id?: number; user_type: TUser },
  ) {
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
  public async getAuthSessions(
    query: IGetAuthSessionQuery,
  ): Promise<IGetAuthSessionData[]> {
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
          } else {
            qb.andWhere('expires_at', '>', this.db.fn.now());
          }
        }
      })
      .orderBy('expires_at', 'desc');
  }

  // get session with user admin
  public async getSessionWithUserAdmin(query: {
    session_id: string;
    expired?: boolean;
    is_revoked?: boolean;
  }): Promise<IGetAuthSessionWiserUserAdminData | null> {
    return await this.db('dbo.auth_sessions AS aus')
      .select(
        'aus.*',
        'ua.username',
        'ua.name',
        'ua.phone_number',
        'ua.role_id',
        'ua.photo',
        'ua.email',
        'ua.status',
        'ua.is_main_user',
        'ua.socket_id',
        'ua.two_fa',
      )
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
          } else {
            qb.andWhere('aus.expires_at', '>', this.db.fn.now());
          }
        }
      })
      .first();
  }

  // get session with user employee
  public async getSessionWithUserEmployee(query: {
    session_id: string;
    expired?: boolean;
    is_revoked?: boolean;
  }): Promise<IGetAuthSessionWiserUserEmployeeData | null> {
    return await this.db('dbo.auth_sessions AS aus')
      .select(
        'aus.*',
        'ue.username',
        'ue.name',
        'ue.phone_number',
        'ue.photo',
        'ue.email',
        'ue.status',
        'ue.two_fa',
        'ue.socket_id',
      )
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
          } else {
            qb.andWhere('aus.expires_at', '>', this.db.fn.now());
          }
        }
      })
      .first();
  }

  // delete auth session
  public async deleteAuthSessions({
    user_type,
    id,
    user_id,
    not_id,
  }: {
    id?: string;
    not_id?: string;
    user_id?: number;
    user_type: TUser;
  }) {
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
  public async insertLastNo(payload: {
    type: string;
    last_number: number;
    last_created: Date;
  }) {
    return await this.db('last_no').withSchema(this.DBO_SCHEMA).insert(payload);
  }

  // Get last no
  public async getLastNo(payload: { type: string }) {
    return await this.db('last_no')
      .withSchema(this.DBO_SCHEMA)
      .select('*')
      .where('type', payload.type)
      .first();
  }

  // Update last no
  public async updateLastNo(
    payload: { last_number: number; last_created: Date },
    where: { type: string },
  ) {
    return await this.db('last_no')
      .withSchema(this.DBO_SCHEMA)
      .update(payload)
      .where('type', where.type);
  }
  // insert Media Files
  public async insertMediaFiles(payload: {
    url: string;
    file_type: string;
    title: string;
    description?: string;
  }) {
    return await this.db('media_files')
      .withSchema(this.DBO_SCHEMA)
      .insert(payload, 'id');
  }

  // get single Media File
  public async getSingleMediaFile(id: number) {
    return await this.db('media_files')
      .withSchema(this.DBO_SCHEMA)
      .where({ id })
      .first();
  }

  // delete Media File
  public async deleteMediaFile(id: number) {
    return await this.db('media_files')
      .withSchema(this.DBO_SCHEMA)
      .where({ id })
      .delete();
  }

  // get Media Files
  public async getMediaFiles(payload: {
    limit?: number;
    skip?: number;
    search?: string;
  }) {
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
export default CommonModel;
