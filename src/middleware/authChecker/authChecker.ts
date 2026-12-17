import { NextFunction, Request, Response } from 'express';
import StatusCode from '../../utils/miscellaneous/statusCode';
import ResMsg from '../../utils/miscellaneous/responseMessage';
import Lib from '../../utils/lib/lib';
import config from '../../config/config';
import { ITokenParseAdmin } from '../../utils/common/commonTypes';
import CommonModel from '../../models/commonModel/commonModel';
import { db } from '../../app/database';

export default class AuthChecker {
  // admin auth checker
  public adminAuthChecker = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    const { authorization } = req.headers;

    if (!authorization) {
      res
        .status(StatusCode.HTTP_UNAUTHORIZED)
        .json({ success: false, message: ResMsg.HTTP_UNAUTHORIZED });
      return;
    }

    const authSplit = authorization.split(' ');

    if (authSplit.length !== 2) {
      res.status(StatusCode.HTTP_UNAUTHORIZED).json({
        success: false,
        message: ResMsg.HTTP_UNAUTHORIZED,
      });
      return;
    }

    const verify = Lib.verifyToken(
      authSplit[1],
      config.JWT_SECRET_ADMIN_ACCESS,
    ) as ITokenParseAdmin;

    if (!verify) {
      res
        .status(StatusCode.HTTP_UNAUTHORIZED)
        .json({ success: false, message: ResMsg.HTTP_UNAUTHORIZED });
      return;
    } else {
      const { session_id } = verify;

      const commonModel = new CommonModel(db);

      const checkAdmin = await commonModel.getSessionWithUserAdmin({
        session_id,
        is_revoked: false,
        expired: false,
      });

      if (checkAdmin) {
        if (!checkAdmin.status) {
          res
            .status(StatusCode.HTTP_UNAUTHORIZED)
            .json({ success: false, message: ResMsg.HTTP_UNAUTHORIZED });
          return;
        }

        req.admin = {
          is_main_user: checkAdmin.is_main_user,
          name: checkAdmin.name,
          photo: checkAdmin.photo,
          user_email: checkAdmin.email,
          user_id: checkAdmin.user_id,
          role_id: checkAdmin.role_id,
          status: checkAdmin.status,
          username: checkAdmin.username,
          phone_number: checkAdmin.phone_number,
          session_id,
          socket_id: checkAdmin.socket_id,
          create_date: checkAdmin.created_at,
        };

        next();
      } else {
        res
          .status(StatusCode.HTTP_UNAUTHORIZED)
          .json({ success: false, message: ResMsg.HTTP_UNAUTHORIZED });
      }
    }
  };
}
