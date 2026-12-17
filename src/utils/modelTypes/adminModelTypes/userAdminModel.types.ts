export type CRUD_ENUM_TYPE = 'CREATE' | 'GET' | 'UPDATE' | 'DELETE';

export interface IAdminCreatePayload {
  username: string;
  name: string;
  email: string;
  password_hash: string;
  phone_number: string;
  photo?: string | null;
  role_id: number;
  status?: boolean;
  created_by?: number | null;
  create_date?: Date;
  is_main_user?: boolean;
  socket_id?: string | null;
  two_fa?: boolean;
}

export interface IGetAdminListFilterQuery {
  filter?: string;
  role_id?: number;
  status?: boolean;
  limit?: number;
  skip?: number;
}

export interface IGetAdminData {
  id: number;
  username: string;
  name: string;
  email: string;
  phone_number: string;
  photo?: string | null;
  role_id: number;
  role_name?: string;
  is_main_user: boolean;
  status: boolean;
  socket_id?: string | null;
}

export interface IGetSingleAdminQuery {
  id?: number;
  status?: boolean;
  username?: string;
}

export interface IGetSingleAdminData {
  id: number;
  username: string;
  name: string;
  email: string;
  password_hash: string;
  phone_number: string;
  photo?: string | null;
  role_id: number;
  role: string;
  status: boolean;
  created_by?: number | null;
  create_date: Date;
  is_main_user: boolean;
  socket_id?: string | null;
  two_fa?: boolean;
  created_by_name?: string;
}

export interface ICheckUserAdmin {
  id: number;
  username: string;
  name: string;
  phone_number: string;
  role_id: number;
  password_hash: string;
  photo?: string | null;
  email: string;
  status: boolean;
  is_main_user: boolean;
  two_fa?: boolean;
  create_date: string;
}

export interface IUpdateAdminPayload {
  username?: string;
  airport_tenant_id?: number | null;
  name?: string;
  email?: string;
  password_hash?: string;
  phone_number?: string;
  photo?: string | null;
  role_id?: number;
  status?: boolean;
  created_by?: number | null;
  is_main_user?: boolean;
  socket_id?: string | null;
  is_online?: boolean;
  two_fa?: boolean;
}

export interface ICreateAdminRolePayload {
  name: string;
  created_by: number;
  description?: string;
  is_main_role?: boolean;
}

export interface IGetAdminRoleListQuery {
  filter?: string;
  status?: boolean;
  limit?: string;
  skip?: string;
}

export interface ICheckAdminRolePayload {
  name?: string;
  id?: number;
  status?: boolean;
}

export interface IGetAdminRoleListData {
  id: number;
  role_name: string;
  status: boolean;
  is_main_role: boolean;
  create_date: string;
  created_by: number;
  created_by_name: string;
}

export interface IUpdateAdminRolePayload {
  name?: string;
  status?: boolean;
}

export interface IGetAdminAllPermissionsData {
  id: number;
  name: string;
}

export interface IGetAllPermissionsOfRoleData {
  role_id: number;
  module_id: number;
  module_name: string;
  module_key: string;
  module_icon: string;
  module_route_path: string;
  module_is_standalone: boolean;
  sub_module_id: number;
  sub_module_name: string;
  sub_module_key: string;
  sub_module_icon: string;
  sub_module_route_path: string;
  permission_name: string;
  read: boolean;
  write: boolean;
  update: boolean;
  delete: boolean;
}

export interface IInsertAdminRolePermissionPayload {
  role_id: number;
  module_id?: number;
  sub_module_id?: number;
  read?: boolean;
  write?: boolean;
  update?: boolean;
  delete?: boolean;
}

export interface ICreateAdminAuditTrailPayload {
  created_by: number;
  type: CRUD_ENUM_TYPE;
  details: string;
  payload?: object | string;
}

export interface IGetAdminAuditTrailQuery {
  type?: CRUD_ENUM_TYPE;
  created_by?: number;
  limit?: number;
  skip?: number;
  from_date?: string;
  to_date?: string;
}
