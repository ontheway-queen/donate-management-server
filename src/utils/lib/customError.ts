import {
  ERROR_LEVEL_CRITICAL,
  ERROR_LEVEL_DEBUG,
  ERROR_LEVEL_ERROR,
  ERROR_LEVEL_INFO,
  ERROR_LEVEL_WARNING,
} from '../constants/projectConstants';

type ErrorLevel =
  | typeof ERROR_LEVEL_DEBUG
  | typeof ERROR_LEVEL_INFO
  | typeof ERROR_LEVEL_WARNING
  | typeof ERROR_LEVEL_ERROR
  | typeof ERROR_LEVEL_CRITICAL;

export default class CustomError extends Error {
  public status: number;
  public level?: ErrorLevel;
  public metadata?: Record<string, any>;

  constructor(
    message: string,
    status: number = 500,
    level: ErrorLevel = ERROR_LEVEL_ERROR,
    metadata?: Record<string, any>,
  ) {
    super(message);
    this.status = status;
    this.level = level;
    this.metadata = metadata;
    Object.setPrototypeOf(this, CustomError.prototype);
  }
}
