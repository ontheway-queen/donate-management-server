import { Router } from 'express';
import Uploader from '../middleware/uploader/uploader';
import FileFolder from '../utils/miscellaneous/fileFolders';

export default abstract class AbstractRouter {
  public router = Router();
  protected uploader = new Uploader();
  protected fileFolders = FileFolder;
}
