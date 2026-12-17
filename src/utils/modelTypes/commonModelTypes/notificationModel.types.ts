export type TNotificationType = 'Notice';

export type TNotificationSource = 'Admin';

export type TNotificationAudienceType = 'All' | 'Specific';

/* ==========================================================
   MODULE: DBO.NOTIFICATION
   TABLE : dbo.notification
   DATA TYPE
   ========================================================== */
export interface INotificationData {
  id: number;
  message: string;
  ref_id: number | null;
  type: TNotificationType | null;
  source: TNotificationSource;
  target_audience: TNotificationAudienceType;
  created_at: Date | string;
}

/* ==========================================================
   MODULE: DBO.NOTIFICATION
   USER VIEW WITH READ STATUS
   ========================================================== */
export interface IUserNotificationData extends INotificationData {
  is_read: boolean;
  read_at: Date | string | null;
}

/* ==========================================================
   MODULE: DBO.NOTIFICATION
   CREATE PAYLOAD
   ========================================================== */
export interface INotificationCreatePayload {
  message: string;
  ref_id?: number | null;
  type?: TNotificationType | null;
  source: TNotificationSource;
  target_audience: TNotificationAudienceType;
}

/* ==========================================================
   MODULE: DBO.NOTIFICATION
   GET ALL FILTER
   ========================================================== */
export interface IGetNotificationFilter {
  user_id: number;
  user_created_at: string | Date;
  source: TNotificationSource;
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

export type INotificationEmployeeCreatePayload = INotificationUserCreatePayload;

/* ==========================================================
   MODULE: DBO.NOTIFICATION_USER
   UPDATE PAYLOAD
   ========================================================== */
export interface INotificationUserUpdatePayload {
  is_read?: boolean;
  read_at?: Date | string | null;
}
