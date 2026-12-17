/* ===================== MODULE TYPES ===================== */
export interface ICreateModuleReqBody {
  name: string;
  key: string;
  icon?: string | null;
  sort_order?: number;
  is_standalone?: boolean;
  status?: boolean;
  route_path?: string | null;
}

export interface IUpdateModuleReqBody {
  name?: string;
  key?: string;
  icon?: string | null;
  sort_order?: number;
  is_standalone?: boolean;
  status?: boolean;
  route_path?: string | null;
}

export interface IGetModuleReqQuery {
  filter?: string;
  status?: boolean;
  is_standalone?: boolean;
  with_sub_modules?: boolean;
  limit?: number;
  skip?: number;
}

/* ===================== SUB-MODULE TYPES ===================== */
export interface ICreateSubModuleReqBody {
  module_id: number;
  name: string;
  key: string;
  icon?: string | null;
  route_path?: string | null;
  sort_order?: number;
  status?: boolean;
}

export interface IUpdateSubModuleReqBody {
  module_id?: number;
  name?: string;
  key?: string;
  icon?: string | null;
  route_path?: string | null;
  sort_order?: number;
  status?: boolean;
}

export interface IGetSubModuleReqQuery {
  module_id?: number;
  filter?: string;
  status?: boolean;
  limit?: number;
  skip?: number;
}
