"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const abstract_controller_1 = __importDefault(require("../../../abstract/abstract.controller"));
const publicCommon_service_1 = __importDefault(require("../services/publicCommon.service"));
const publicCommon_validator_1 = __importDefault(require("../utils/validators/publicCommon.validator"));
class PublicCommonController extends abstract_controller_1.default {
    commonService = new publicCommon_service_1.default();
    validator = new publicCommon_validator_1.default();
    constructor() {
        super();
    }
}
exports.default = PublicCommonController;
