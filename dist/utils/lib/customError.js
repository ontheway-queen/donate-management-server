"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const projectConstants_1 = require("../constants/projectConstants");
class CustomError extends Error {
    status;
    level;
    metadata;
    constructor(message, status = 500, level = projectConstants_1.ERROR_LEVEL_ERROR, metadata) {
        super(message);
        this.status = status;
        this.level = level;
        this.metadata = metadata;
        Object.setPrototypeOf(this, CustomError.prototype);
    }
}
exports.default = CustomError;
