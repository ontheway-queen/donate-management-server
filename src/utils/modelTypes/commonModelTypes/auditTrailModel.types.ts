export type TAuditTrailSource =
  | 'ADMIN'
  | 'DONOR'
  | 'STUDENT'
  | 'TEACHER'
  | 'PUBLIC';
export type TAuditTrailType = 'CREATE' | 'UPDATE' | 'DELETE' | 'GET';

export interface ICreateAuditTrail {
  created_by: number;
  type: TAuditTrailType;
  source: TAuditTrailSource;
  details: string;
  payload?: any;
}

export interface IGetAuditTrailFilter {
  created_by?: number;
  source?: TAuditTrailSource;
  type?: TAuditTrailType;
  from_date?: string;
  to_date?: string;
  filter?: string;
  limit?: number;
  skip?: number;
  with_total?: boolean;
}
