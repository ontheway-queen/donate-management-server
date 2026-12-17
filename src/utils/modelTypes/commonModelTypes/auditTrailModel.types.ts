export type TAuditTrailSource = 'Admin';
export type TAuditTrailType = 'CREATE' | 'UPDATE' | 'DELETE' | 'GET';

export interface IAuditTrail {
  id: number;
  created_by: number;
  type: TAuditTrailType;
  source: TAuditTrailSource;
  details: string;
  created_at: Date | string;
  payload?: any;
}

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

export interface IAuditTrailData extends IAuditTrail {
  creator_name?: string;
  creator_email?: string;
  creator_employee_code?: string;
}
