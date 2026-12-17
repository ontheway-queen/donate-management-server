"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const uploader_1 = __importDefault(require("../middleware/uploader/uploader"));
const fileFolders_1 = __importDefault(require("../utils/miscellaneous/fileFolders"));
class AbstractRouter {
    router = (0, express_1.Router)();
    uploader = new uploader_1.default();
    fileFolders = fileFolders_1.default;
}
exports.default = AbstractRouter;
