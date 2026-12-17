import { Request, Response } from 'express';
import AbstractController from '../../../abstract/abstract.controller';
import PublicCommonService from '../services/publicCommon.service';
import PublicCommonValidator from '../utils/validators/publicCommon.validator';

export default class PublicCommonController extends AbstractController {
  private commonService = new PublicCommonService();
  private validator = new PublicCommonValidator();
  constructor() {
    super();
  }
}
