import { ITokenParseAdmin } from './src/utils/common/commonTypes';

declare global {
  namespace Express {
    interface Request {
      id: string;
      admin: ITokenParseAdmin;
      upFiles?: string[];
    }
  }
}

export {};
