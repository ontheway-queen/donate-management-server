"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_s3_1 = require("@aws-sdk/client-s3");
const config_1 = __importDefault(require("../../config/config"));
const uploaderConstants_1 = require("../../middleware/uploader/uploaderConstants");
class ManageFile {
    s3Client;
    constructor() {
        this.s3Client = new client_s3_1.S3Client({
            region: config_1.default.AWS_REGION,
            credentials: {
                accessKeyId: config_1.default.AWS_S3_ACCESS_KEY,
                secretAccessKey: config_1.default.AWS_S3_SECRET_KEY,
            },
        });
    }
    async deleteFromCloud(files) {
        if (!files.length || !config_1.default.AWS_S3_BUCKET)
            return;
        try {
            const deleteParams = {
                Bucket: config_1.default.AWS_S3_BUCKET,
                Delete: {
                    Objects: files.map((file) => ({
                        Key: `${uploaderConstants_1.ROOT_FILE_FOLDER}/${file}`,
                    })),
                },
            };
            await this.s3Client.send(new client_s3_1.DeleteObjectsCommand(deleteParams));
        }
        catch (error) {
            console.error('[ManageFile] Cloud file deletion error:', error);
        }
    }
}
exports.default = ManageFile;
