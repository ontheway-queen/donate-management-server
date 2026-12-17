export type TNotificationType = 'REMINDER';

export type TNotificationAudienceType =
  | 'ALL'
  | 'ADMIN'
  | 'DONOR'
  | 'STUDENT'
  | 'TEACHER';

/* ==========================================================
   MODULE: DBO.NOTIFICATION
   CREATE PAYLOAD
   ========================================================== */
export interface INotificationCreatePayload {
  message: string;
  ref_id?: number | null;
  type?: TNotificationType | null;
  user_id?: number | null;
  target_audience?: TNotificationAudienceType | null;
}

/* ==========================================================
   MODULE: DBO.NOTIFICATION
   GET ALL FILTER
   ========================================================== */
export interface IGetNotificationFilter {
  user_id: number;
  user_created_at: string | Date;
  ref_id?: number;
  type?: TNotificationType;
  target_audience?: TNotificationAudienceType;
}

/* ==========================================================
   MODULE: DBO.NOTIFICATION_USER
   CREATE PAYLOAD
   ========================================================== */
export interface INotificationUserCreatePayload {
  notification_id: number;
  user_id: number;
  is_read?: boolean;
  read_at?: Date | string | null;
}

/* ==========================================================
   MODULE: DBO.NOTIFICATION_USER
   UPDATE PAYLOAD
   ========================================================== */
export interface INotificationUserUpdatePayload {
  is_read?: boolean;
  read_at?: Date | string | null;
}
