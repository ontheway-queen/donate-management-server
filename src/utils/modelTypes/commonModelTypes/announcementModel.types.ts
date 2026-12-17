export interface ICreateAnnouncementPayload {
  announcement: string;
  status?: boolean;
}

export interface IUpdateAnnouncementPayload {
  announcement?: string;
  status?: boolean;
}

export interface IGetAnnouncementFilterQuery {
  id?: number;
  status?: boolean;
  filter?: string;
  limit?: number;
  skip?: number;
  with_total?: boolean;
}

export interface IAnnouncementData {
  id: number;
  announcement: string;
  status: boolean;
}
