export type TCronJobStatus = 'Scheduled' | 'Done' | 'Failed' | 'Cancelled';

export type TCronJobType = 'Other';

/* ==========================================================
   MODULE: DBO.CRON_JOBS
   TABLE : dbo.cron_jobs
   DATA TYPE
   ========================================================== */
export interface ICronJobData {
  id: number;
  job_id: string;
  status: TCronJobStatus;
  publish_date: Date | string;
  type: TCronJobType;
  created_by: number;
  created_at: Date | string;
  ref_id: number;
  data: any;
}

/* ==========================================================
   MODULE: DBO.CRON_JOBS
   CREATE PAYLOAD
   ========================================================== */
export interface ICronJobCreatePayload {
  job_id: string;
  status?: TCronJobStatus;
  publish_date: Date | string;
  type: TCronJobType;
  created_by: number;
  ref_id: number;
  data?: any;
}

/* ==========================================================
   MODULE: DBO.CRON_JOBS
   UPDATE PAYLOAD
   ========================================================== */
export interface ICronJobUpdatePayload {
  job_id?: string;
  status?: TCronJobStatus;
  publish_date?: Date | string;
  type?: TCronJobType;
  ref_id?: number;
  data?: any;
}

/* ==========================================================
   MODULE: DBO.CRON_JOBS
   FILTER PAYLOAD
   ========================================================== */
export interface IGetCronJobFilter {
  id?: number;
  job_id?: string;
  ref_id?: number;
  type?: TCronJobType;
  status?: TCronJobStatus;
  from_date?: string;
  to_date?: string;
  limit?: number;
  skip?: number;
}
