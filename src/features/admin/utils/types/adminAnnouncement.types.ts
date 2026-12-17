export interface ICreateAnnouncementReqBody {
  announcement: string;
  status?: boolean;
}

export interface IUpdateAnnouncementReqBody {
  announcement?: string;
  status?: boolean;
}

export interface IGetAnnouncementFilterQuery {
  filter?: string;
  status?: boolean;
  limit?: number;
  skip?: number;
}
