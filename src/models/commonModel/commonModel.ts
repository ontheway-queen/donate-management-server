import {
  and,
  desc,
  eq,
  gt,
  ilike,
  lte,
  ne,
  or,
  sql,
  SQL,
} from 'drizzle-orm';
import {
  authSessions,
  emailOtp,
  lastNo,
  mediaFiles,
} from '../../database/schema';
import {
  IGetAuthSessionQuery,
  IInsertAuthSessionPayload,
  IUpdateAuthSessionPayload,
  TDB,
} from '../../utils/common/commonTypes';
import {
  DATA_LIMIT,
  OTP_DEFAULT_EXPIRY,
} from '../../utils/constants/projectConstants';
import {
  IGetOTPPayload,
  IInsertOTPPayload,
} from '../../utils/modelTypes/commonModelTypes/commonModel.types';

class CommonModel {
  private db: TDB;

  constructor(db: TDB) {
    this.db = db;
  }

  // get otp
  public async getOTP(payload: IGetOTPPayload) {
    const conditions: SQL[] = [
      eq(emailOtp.email, payload.email),
      eq(emailOtp.type, payload.type as any),
      eq(emailOtp.matched, false),
      sql`${emailOtp.create_date} + interval '${sql.raw(String(OTP_DEFAULT_EXPIRY))} minutes' > NOW()`,
    ];

    return await this.db
      .select({
        id: emailOtp.id,
        otp: emailOtp.hashed_otp,
        tried: sql<number>`COALESCE(${emailOtp.tried}, 0)`,
      })
      .from(emailOtp)
      .where(and(...conditions));
  }

  // insert OTP
  public async insertOTP(payload: IInsertOTPPayload) {
    return await this.db.insert(emailOtp).values(payload as any);
  }

  // update otp
  public async updateOTP(
    payload: { tried: number; matched?: number | boolean },
    where: { id: number },
  ) {
    const conditions: SQL[] = [eq(emailOtp.id, where.id)];

    const updateData: { tried: number; matched?: boolean } = {
      tried: payload.tried,
    };
    if (payload.matched !== undefined) {
      updateData.matched = Boolean(payload.matched);
    }

    return await this.db
      .update(emailOtp)
      .set(updateData)
      .where(and(...conditions));
  }

  // insert auth session
  public async insertAuthSessions(payload: IInsertAuthSessionPayload) {
    return await this.db
      .insert(authSessions)
      .values(payload as any)
      .returning({ id: authSessions.id });
  }

  // update auth session
  public async updateAuthSessions(
    payload: IUpdateAuthSessionPayload,
    query: { id?: string; user_id?: number },
  ) {
    if (!query.id && !query.user_id) {
      throw new Error('updateAuthSessions must specify at least id or user_id');
    }

    const conditions: SQL[] = [];
    if (query.id) conditions.push(eq(authSessions.id, query.id));
    if (query.user_id) conditions.push(eq(authSessions.user_id, query.user_id));

    return await this.db
      .update(authSessions)
      .set(payload)
      .where(and(...conditions));
  }

  // get auth session
  public async getAuthSessions(query: IGetAuthSessionQuery) {
    const conditions: SQL[] = [];

    if (query.user_id) conditions.push(eq(authSessions.user_id, query.user_id));
    if (query.id) conditions.push(eq(authSessions.id, query.id));
    if (query.is_revoked !== undefined) {
      conditions.push(eq(authSessions.is_revoked, query.is_revoked));
    }
    if (query.expired !== undefined) {
      if (query.expired) {
        conditions.push(lte(authSessions.expires_at, sql`NOW()`));
      } else {
        conditions.push(gt(authSessions.expires_at, sql`NOW()`));
      }
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    return await this.db
      .select()
      .from(authSessions)
      .where(whereClause)
      .orderBy(desc(authSessions.expires_at));
  }

  // delete auth session
  public async deleteAuthSessions({
    id,
    user_id,
    not_id,
  }: {
    id?: string;
    not_id?: string;
    user_id?: number;
  }) {
    const conditions: SQL[] = [];
    if (id) conditions.push(eq(authSessions.id, id));
    if (not_id) conditions.push(ne(authSessions.id, not_id));
    if (user_id) conditions.push(eq(authSessions.user_id, user_id));

    if (!conditions.length) {
      throw new Error('deleteAuthSessions must specify at least one condition');
    }

    return await this.db.delete(authSessions).where(and(...conditions));
  }

  // insert Last no
  public async insertLastNo(payload: {
    type: string;
    last_number: number;
    last_created: Date;
  }) {
    return await this.db.insert(lastNo).values(payload as any);
  }

  // Get last no
  public async getLastNo(payload: { type: string }) {
    const [row] = await this.db
      .select()
      .from(lastNo)
      .where(eq(lastNo.type, payload.type as any))
      .limit(1);
    return row;
  }

  // Update last no
  public async updateLastNo(
    payload: { last_number: number; last_created: Date },
    where: { type: string },
  ) {
    return await this.db
      .update(lastNo)
      .set(payload)
      .where(eq(lastNo.type, where.type as any));
  }

  // insert Media Files
  public async insertMediaFiles(payload: {
    url: string;
    file_type: string;
    title: string;
    description?: string;
  }) {
    return await this.db
      .insert(mediaFiles)
      .values(payload)
      .returning({ id: mediaFiles.id });
  }

  // get single Media File
  public async getSingleMediaFile(id: number) {
    const [row] = await this.db
      .select()
      .from(mediaFiles)
      .where(eq(mediaFiles.id, id))
      .limit(1);
    return row;
  }

  // delete Media File
  public async deleteMediaFile(id: number) {
    return await this.db.delete(mediaFiles).where(eq(mediaFiles.id, id));
  }

  // get Media Files
  public async getMediaFiles(payload: {
    limit?: number;
    skip?: number;
    search?: string;
  }) {
    const { limit, skip, search } = payload;

    const whereClause = search
      ? or(
          ilike(mediaFiles.title, `%${search}%`),
          ilike(mediaFiles.description, `%${search}%`),
          ilike(mediaFiles.file_type, `%${search}%`),
        )
      : undefined;

    return await this.db
      .select()
      .from(mediaFiles)
      .where(whereClause)
      .orderBy(desc(mediaFiles.id))
      .limit(limit || DATA_LIMIT)
      .offset(skip || 0);
  }
}

export default CommonModel;
