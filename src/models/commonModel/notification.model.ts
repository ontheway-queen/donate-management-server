import { and, desc, eq, gte, inArray, or, sql, SQL } from 'drizzle-orm';
import { notification, notificationUser } from '../../database/schema';
import { TDB } from '../../utils/common/commonTypes';
import { DATA_LIMIT } from '../../utils/constants/projectConstants';
import {
  IGetNotificationFilter,
  INotificationCreatePayload,
  INotificationUserCreatePayload,
  INotificationUserUpdatePayload,
  TNotificationType,
  TNotificationAudienceType,
} from '../../utils/modelTypes/commonModelTypes/notificationModel.types';

export default class NotificationModel {
  private db: TDB;

  constructor(db: TDB) {
    this.db = db;
  }

  /* ==========================================================
     MODULE: DBO.NOTIFICATION
     TABLE : dbo.notification
     ACTION: CREATE
     ========================================================== */
  public async createNotification(
    payload: INotificationCreatePayload,
  ): Promise<{ id: number }[]> {
    return await this.db
      .insert(notification)
      .values(payload)
      .returning({ id: notification.id });
  }

  /* ==========================================================
     MODULE: DBO.NOTIFICATION
     TABLE : dbo.notification
     ACTION: GET ALL
     ========================================================== */
  public async getAllNotification(filter: IGetNotificationFilter) {
    const conditions: SQL[] = [
      or(
        and(
          eq(notification.target_audience, 'ALL'),
          gte(notification.created_at, new Date(filter.user_created_at)),
        ),
        eq(notification.user_id, filter.user_id),
        eq(notificationUser.user_id, filter.user_id),
      )!,
    ];

    if (filter.ref_id) conditions.push(eq(notification.ref_id, filter.ref_id));
    if (filter.type) conditions.push(eq(notification.type, filter.type));
    if (filter.target_audience) {
      conditions.push(
        eq(notification.target_audience, filter.target_audience),
      );
    }

    return await this.db
      .select({
        id: notification.id,
        message: notification.message,
        ref_id: notification.ref_id,
        type: notification.type,
        user_id: notification.user_id,
        target_audience: notification.target_audience,
        created_at: notification.created_at,
        is_read: sql<boolean>`COALESCE(${notificationUser.is_read}, false)`,
        read_at: notificationUser.read_at,
      })
      .from(notification)
      .leftJoin(
        notificationUser,
        and(
          eq(notificationUser.notification_id, notification.id),
          eq(notificationUser.user_id, filter.user_id),
        ),
      )
      .where(and(...conditions))
      .orderBy(desc(notification.id))
      .limit(DATA_LIMIT);
  }

  public async getAllNotificationIds(filter: {
    ref_id: number;
    type?: TNotificationType;
    target_audience?: TNotificationAudienceType;
    user_id?: number;
  }): Promise<number[]> {
    const conditions: SQL[] = [];
    if (filter.ref_id) conditions.push(eq(notification.ref_id, filter.ref_id));
    if (filter.type) conditions.push(eq(notification.type, filter.type));
    if (filter.target_audience) {
      conditions.push(
        eq(notification.target_audience, filter.target_audience),
      );
    }
    if (filter.user_id) {
      conditions.push(eq(notification.user_id, filter.user_id));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const rows = await this.db
      .select({ id: notification.id })
      .from(notification)
      .where(whereClause);

    return rows.map((r) => r.id);
  }

  /* ==========================================================
     MODULE: DBO.NOTIFICATION
     TABLE : dbo.notification
     ACTION: DELETE
     ========================================================== */
  public async deleteNotification(filter: { id: number }): Promise<number> {
    const res = await this.db
      .delete(notification)
      .where(eq(notification.id, filter.id));
    return res.rowCount ?? 0;
  }

  /* ==========================================================
     MODULE: DBO.NOTIFICATION
     TABLE : dbo.notification
     ACTION: DELETE BULK
     ========================================================== */
  public async deleteNotificationBulk(filter: {
    ids: number[];
  }): Promise<number> {
    if (!filter.ids.length) return 0;
    const res = await this.db
      .delete(notification)
      .where(inArray(notification.id, filter.ids));
    return res.rowCount ?? 0;
  }

  /* ==========================================================
     MODULE: DBO.NOTIFICATION_USER
     TABLE : dbo.notification_user
     ACTION: CREATE
     ========================================================== */
  public async createNotificationUser(
    payload: INotificationUserCreatePayload | INotificationUserCreatePayload[],
  ): Promise<void> {
    const rows = (Array.isArray(payload) ? payload : [payload]).map((row) => ({
      ...row,
      read_at: row.read_at ? new Date(row.read_at) : null,
    }));
    if (!rows.length) return;
    await this.db.insert(notificationUser).values(rows);
  }

  /* ==========================================================
     MODULE: DBO.NOTIFICATION_USER
     TABLE : dbo.notification_user
     ACTION: MARK AS READ (UPSERT)
     ========================================================== */
  public async markAsRead(filter: {
    notification_id: number;
    user_id?: number;
  }): Promise<void> {
    await this.db
      .insert(notificationUser)
      .values({
        notification_id: filter.notification_id,
        user_id: filter.user_id as number,
        is_read: true,
        read_at: new Date(),
      })
      .onConflictDoUpdate({
        target: [notificationUser.notification_id, notificationUser.user_id],
        set: {
          is_read: true,
          read_at: sql`NOW()`,
        },
      });
  }

  /* ==========================================================
     MODULE: DBO.NOTIFICATION_USER
     TABLE : dbo.notification_user
     ACTION: MARK ALL AS READ FOR A USER
     ========================================================== */
  public async markAllAsRead(filter: {
    user_id: number;
    user_created_at: string | Date;
  }): Promise<void> {
    const unreadNotifications = await this.db
      .select({ notification_id: notification.id })
      .from(notification)
      .leftJoin(
        notificationUser,
        and(
          eq(notificationUser.notification_id, notification.id),
          eq(notificationUser.user_id, filter.user_id),
        ),
      )
      .where(
        and(
          or(
            and(
              eq(notification.target_audience, 'ALL'),
              gte(notification.created_at, new Date(filter.user_created_at)),
            ),
            eq(notification.user_id, filter.user_id),
            eq(notificationUser.user_id, filter.user_id),
          )!,
          sql`COALESCE(${notificationUser.is_read}, false) = false`,
        ),
      );

    if (unreadNotifications.length > 0) {
      const payloads = unreadNotifications.map((item) => ({
        notification_id: item.notification_id,
        user_id: filter.user_id,
        is_read: true,
        read_at: new Date(),
      }));

      await this.db
        .insert(notificationUser)
        .values(payloads)
        .onConflictDoUpdate({
          target: [notificationUser.notification_id, notificationUser.user_id],
          set: {
            is_read: true,
            read_at: sql`NOW()`,
          },
        });
    }
  }

  /* ==========================================================
     MODULE: DBO.NOTIFICATION_USER
     TABLE : dbo.notification_user
     ACTION: UPDATE
     ========================================================== */
  public async updateNotificationUser(
    payload: INotificationUserUpdatePayload,
    filter: {
      notification_id: number;
      user_id?: number;
      employee_id?: number;
    },
  ): Promise<number> {
    const targetUserId = (filter.user_id ?? filter.employee_id) as number;

    const res = await this.db
      .update(notificationUser)
      .set(payload as any)
      .where(
        and(
          eq(notificationUser.notification_id, filter.notification_id),
          eq(notificationUser.user_id, targetUserId),
        ),
      );

    return res.rowCount ?? 0;
  }

  /* ==========================================================
     MODULE: DBO.NOTIFICATION_USER
     TABLE : dbo.notification_user
     ACTION: DELETE
     ========================================================== */
  public async deleteNotificationUser(filter: {
    notification_id?: number;
    notification_ids?: number[];
    user_id?: number;
    user_ids?: number[];
  }): Promise<number> {
    const conditions: SQL[] = [];
    if (filter.notification_id) {
      conditions.push(
        eq(notificationUser.notification_id, filter.notification_id),
      );
    }
    if (filter.notification_ids?.length) {
      conditions.push(
        inArray(notificationUser.notification_id, filter.notification_ids),
      );
    }
    if (filter.user_id) {
      conditions.push(eq(notificationUser.user_id, filter.user_id));
    }
    if (filter.user_ids?.length) {
      conditions.push(inArray(notificationUser.user_id, filter.user_ids));
    }

    if (!conditions.length) return 0;

    const res = await this.db
      .delete(notificationUser)
      .where(and(...conditions));
    return res.rowCount ?? 0;
  }
}
