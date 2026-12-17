import { S3Client } from '@aws-sdk/client-s3';
import config from '../config/config';
import { allowAllFileTypes } from '../middleware/uploader/uploaderConstants';

abstract class CommonAbstractStorage {
  protected allowed_file_types: string[];
  protected error_message: string;
  protected s3Client: S3Client;

  constructor() {
    this.allowed_file_types = allowAllFileTypes;
    this.error_message = 'Only .jpg, .jpeg, .webp, .png, or .pdf formats allowed!';
    this.s3Client = new S3Client({
      region: config.AWS_REGION,
      credentials: {
        accessKeyId: config.AWS_S3_ACCESS_KEY,
        secretAccessKey: config.AWS_S3_SECRET_KEY,
      },
    });
  }
}

export default CommonAbstractStorage;
