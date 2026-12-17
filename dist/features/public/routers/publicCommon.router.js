"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const abstract_router_1 = __importDefault(require("../../../abstract/abstract.router"));
const publicCommon_controller_1 = __importDefault(require("../controllers/publicCommon.controller"));
class PublicCommonRouter extends abstract_router_1.default {
    Controller = new publicCommon_controller_1.default();
    constructor() {
        super();
        this.callRouter();
    }
    callRouter() { }
}
exports.default = PublicCommonRouter;
