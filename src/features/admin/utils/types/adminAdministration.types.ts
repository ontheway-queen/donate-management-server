// ========================
// ROLE TYPES
// ========================

export interface IAdminPermission {
  module_id: number;
  sub_module_id?: number;
  read?: boolean;
  write?: boolean;
  update?: boolean;
  delete?: boolean;
}

export interface ICreateRoleReqBody {
  name: string;
  description?: string;
  permissions: IAdminPermission[];
}

export interface IUpdateRoleReqBody {
  name?: string;
  description?: string;
  status?: boolean;
  permissions?: IAdminPermission[];
}

export interface IGetRolesFilterQuery {
  filter?: string;
  status?: string; // 'true' | 'false' from query string
  limit?: string;
  skip?: string;
}

export interface IRoleIdParam {
  id: number;
}

// ========================
// ADMIN TYPES
// ========================

export interface ICreateAdminReqBody {
  name: string;
  email: string;
  phone_number: string;
  password: string;
  role_id: number;
  two_fa?: boolean;
}

export interface IUpdateAdminReqBody {
  name?: string;
  email?: string;
  phone_number?: string;
  role_id?: number;
  status?: boolean;
  two_fa?: boolean;
}

export interface IGetAdminsFilterQuery {
  filter?: string;
  role_id?: number;
  status?: string; // 'true' | 'false' from query string
  limit?: string;
  skip?: string;
}

export interface IAdminIdParam {
  id: number;
}
