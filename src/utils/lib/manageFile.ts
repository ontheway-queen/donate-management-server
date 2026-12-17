import { DeleteObjectsCommand, S3Client } from '@aws-sdk/client-s3';
import config from '../../config/config';
import { ROOT_FILE_FOLDER } from '../../middleware/uploader/uploaderConstants';

class ManageFile {
  private s3Client: S3Client;

  constructor() {
    this.s3Client = new S3Client({
      region: config.AWS_REGION,
      credentials: {
        accessKeyId: config.AWS_S3_ACCESS_KEY,
        secretAccessKey: config.AWS_S3_SECRET_KEY,
      },
    });
  }

  public async deleteFromCloud(files: string[]): Promise<void> {
    if (!files.length || !config.AWS_S3_BUCKET) return;

    try {
      const deleteParams = {
        Bucket: config.AWS_S3_BUCKET,
        Delete: {
          Objects: files.map((file) => ({
            Key: `${ROOT_FILE_FOLDER}/${file}`,
          })),
        },
      };

      await this.s3Client.send(new DeleteObjectsCommand(deleteParams));
    } catch (error) {
      console.error('[ManageFile] Cloud file deletion error:', error);
    }
  }
}

export default ManageFile;
