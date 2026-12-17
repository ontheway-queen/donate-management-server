"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = require("../app/database");
const rootModel_1 = __importDefault(require("../models/rootModel"));
const manageFile_1 = __importDefault(require("../utils/lib/manageFile"));
const responseMessage_1 = __importDefault(require("../utils/miscellaneous/responseMessage"));
const statusCode_1 = __importDefault(require("../utils/miscellaneous/statusCode"));
class AbstractServices {
    db = database_1.db;
    manageFile = new manageFile_1.default();
    ResMsg = responseMessage_1.default;
    StatusCode = statusCode_1.default;
    Model = new rootModel_1.default();
    // Common function to insert Audit Trail Log
    async insertAuditTrail(data) {
        try {
            const auditModel = this.Model.auditTrailModel(data.trx);
            await auditModel.createAudit({
                created_by: data.created_by,
                type: data.type,
                source: data.source,
                details: data.details,
                payload: data.payload
                    ? typeof data.payload === 'string'
                        ? data.payload
                        : JSON.stringify(data.payload)
                    : null,
            });
        }
        catch (err) {
            console.error('Audit trail logging failed:', err);
        }
    }
}
exports.default = AbstractServices;
