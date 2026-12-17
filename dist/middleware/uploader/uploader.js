"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const multer_s3_1 = __importDefault(require("multer-s3"));
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const uploaderConstants_1 = require("./uploaderConstants");
const config_1 = __importDefault(require("../../config/config"));
const abstract_storage_1 = __importDefault(require("../../abstract/abstract.storage"));
const customError_1 = __importDefault(require("../../utils/lib/customError"));
const client_s3_1 = require("@aws-sdk/client-s3");
class Uploader extends abstract_storage_1.default {
    constructor() {
        super();
    }
    // cloud upload raw
    cloudUploadRaw(folder, fields, types = uploaderConstants_1.allowAllFileTypes) {
        return (req, res, next) => {
            req.upFiles = [];
            const upload = (0, multer_1.default)({
                storage: (0, multer_s3_1.default)({
                    acl: 'public-read',
                    s3: this.s3Client,
                    bucket: config_1.default.AWS_S3_BUCKET,
                    metadata: function (_req, file, cb) {
                        cb(null, { fieldName: file.fieldname });
                    },
                    key: function (req, file, cb) {
                        const fileWithFolder = folder +
                            '/' +
                            Date.now() +
                            '-' +
                            Math.round(Math.random() * 1e9) +
                            path_1.default.extname(file.originalname);
                        file.filename = fileWithFolder;
                        if (req.upFiles)
                            req.upFiles.push(fileWithFolder);
                        cb(null, `${uploaderConstants_1.ROOT_FILE_FOLDER}/${fileWithFolder}`);
                    },
                }),
                fileFilter: function (_req, file, cb) {
                    // Check allowed extensions
                    if (types.includes('*/*')) {
                        if (!fields) {
                            cb(null, true); // no errors
                        }
                        else if (fields.includes(file.fieldname)) {
                            cb(null, true); // no errors
                        }
                        else {
                            cb(new Error(`File fieldname '${file.fieldname}' is not allowed`));
                        }
                    }
                    else {
                        cb(new Error('File mimetype is not allowed' + ' for ' + file.fieldname));
                    }
                },
            });
            upload.any()(req, res, (err) => {
                if (err) {
                    next(new customError_1.default(err.message, 500));
                }
                else {
                    next();
                }
            });
        };
    }
    // store file in memory
    uploadRawNStoreFileInMemory(folder, fields, types = uploaderConstants_1.allowAllFileTypes) {
        return (req, res, next) => {
            const upload = (0, multer_1.default)({
                storage: multer_1.default.memoryStorage(),
                limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
                fileFilter: function (_req, file, cb) {
                    // Check allowed extensions
                    if (types.includes('*/*')) {
                        if (!fields) {
                            cb(null, true); // no errors
                        }
                        else if (fields.includes(file.fieldname)) {
                            cb(null, true); // no errors
                        }
                        else {
                            cb(new Error(`File fieldname '${file.fieldname}' is not allowed`));
                        }
                    }
                    else {
                        cb(new Error('File mimetype is not allowed' + ' for ' + file.fieldname));
                    }
                },
            });
            upload.any()(req, res, async (err) => {
                req.upFiles = [];
                if (req?.files) {
                    for (const file of req.files) {
                        const fileWithFolder = folder +
                            '/' +
                            Date.now() +
                            '-' +
                            Math.round(Math.random() * 1e9) +
                            path_1.default.extname(file.originalname);
                        file.filename = fileWithFolder;
                        req.upFiles.push(fileWithFolder);
                        await this.s3Client.send(new client_s3_1.PutObjectCommand({
                            Bucket: config_1.default.AWS_S3_BUCKET,
                            Key: uploaderConstants_1.ROOT_FILE_FOLDER + '/' + fileWithFolder, // e.g., folder/filename.ext
                            Body: file.buffer, // The file buffer from memory
                            ACL: 'public-read', // Set permissions as needed
                            ContentType: file.mimetype, // Set the content type
                        }));
                    }
                }
                if (err) {
                    next(new customError_1.default(err.message, 500));
                }
                else {
                    next();
                }
            });
        };
    }
}
exports.default = Uploader;
