export interface IAdminModuleData {
  id: number;
  name: string;
  key: string;
  icon: string | null;
  sort_order: number;
  is_standalone: boolean;
  status: boolean;
  created_at: Date;
  route_path: string | null;
  sub_modules?: IAdminSubModuleData[];
}

export interface ICreateAdminModulePayload {
  name: string;
  key: string;
  icon?: string | null;
  sort_order?: number;
  is_standalone?: boolean;
  status?: boolean;
  route_path?: string | null;
  created_at?: Date;
}

export interface IUpdateAdminModulePayload {
  name?: string;
  key?: string;
  icon?: string | null;
  sort_order?: number;
  is_standalone?: boolean;
  status?: boolean;
  route_path?: string | null;
}

export interface IGetAdminModuleFilterQuery {
  id?: number;
  key?: string;
  filter?: string;
  status?: boolean;
  is_standalone?: boolean;
  limit?: number;
  skip?: number;
  with_sub_modules?: boolean;
  with_total?: boolean;
}

export interface IAdminSubModuleData {
  id: number;
  module_id: number;
  module_name?: string;
  module_key?: string;
  name: string;
  key: string;
  icon: string | null;
  route_path: string | null;
  sort_order: number;
  status: boolean;
  created_at: Date;
}

export interface ICreateAdminSubModulePayload {
  module_id: number;
  name: string;
  key: string;
  route_path?: string | null;
  sort_order?: number;
  status?: boolean;
  icon?: string | null;
  created_at?: Date;
}

export interface IUpdateAdminSubModulePayload {
  module_id?: number;
  name?: string;
  key?: string;
  route_path?: string | null;
  sort_order?: number;
  status?: boolean;
  icon?: string | null;
}

export interface IGetAdminSubModuleFilterQuery {
  id?: number;
  module_id?: number;
  key?: string;
  filter?: string;
  status?: boolean;
  limit?: number;
  skip?: number;
  with_total?: boolean;
}
