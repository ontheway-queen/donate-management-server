import { Request, Response, NextFunction } from 'express';
import ManageFile from '../../utils/lib/manageFile';
import CustomError from '../../utils/lib/customError';
import { crashWinstonLogger } from '../../utils/requestLogger/winstonConfig';

export default class ErrorHandler {
  private manageFile: ManageFile;

  constructor() {
    this.manageFile = new ManageFile();
  }

  // handleErrors
  public handleErrors = async (
    err: CustomError,
    req: Request,
    res: Response,
    _next: NextFunction,
  ) => {
    // Delete any uploaded temp files if request failed
    const files = req.upFiles || [];
    if (files.length) {
      await this.manageFile.deleteFromCloud(files);
    }

    const statusCode = err.status || 500;
    const requestId =
      (req as any).id || (res.getHeader('X-Request-Id') as string) || null;

    // Attach complete error information to request so requestLogger captures full stack
    (req as any).errorDetails = {
      name: err.name || 'CustomError',
      message: err.message || 'Internal Server Error',
      stack: err.stack || null,
      status: statusCode,
      level: err.level,
      metadata: err.metadata,
    };

    // If internal server error (500), log directly to crash/error log rotate
    if (statusCode >= 500) {
      try {
        crashWinstonLogger.error({
          message: `UNHANDLED 500 SERVER ERROR: ${err.message}`,
          requestId,
          apiRoute: req.originalUrl || req.url,
          method: req.method,
          error: {
            name: err.name || 'Error',
            message: err.message,
            stack: err.stack,
            metadata: err.metadata,
          },
        });
      } catch (logErr) {
        console.error('Failed to log error to crashWinstonLogger:', logErr);
      }
    }

    res.status(statusCode).json({
      success: false,
      message: err.message,
      requestId,
    });
  };
}
