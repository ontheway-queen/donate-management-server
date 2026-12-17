"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const http_1 = require("http");
const morgan_1 = __importDefault(require("morgan"));
const errorHandler_1 = __importDefault(require("../middleware/errorHandler/errorHandler"));
const customError_1 = __importDefault(require("../utils/lib/customError"));
const cors_2 = require("../utils/miscellaneous/cors");
const router_1 = __importDefault(require("./router"));
const requestLogger_1 = require("../middleware/requestLogger/requestLogger");
class App {
    app = (0, express_1.default)();
    server;
    port;
    origin;
    constructor(port) {
        this.server = (0, http_1.createServer)(this.app);
        this.origin = cors_2.origin;
        this.port = port;
        this.initMiddleware();
        this.initRouters();
        this.notFoundRouter();
        this.errorHandle();
        this.disableXPoweredBy();
    }
    async startServer() {
        this.server.listen(this.port, () => {
            console.log(`Backend Application server started successfully on port: ${this.port} 🚀`);
        });
    }
    initMiddleware() {
        this.app.set('trust proxy', 1);
        this.app.use((0, cors_1.default)({
            origin: this.origin,
            credentials: true,
            exposedHeaders: ['X-Request-Id'],
        }));
        this.app.use(express_1.default.json({ limit: '10mb' }));
        this.app.use(express_1.default.urlencoded({ limit: '10mb', extended: true }));
        this.app.use((0, morgan_1.default)('dev'));
        this.app.use((0, cookie_parser_1.default)());
        this.app.use(requestLogger_1.requestLoggerMiddleware);
        this.app.use((0, express_rate_limit_1.default)({
            windowMs: 10 * 60 * 1000, // 10 minutes
            limit: 1000, // Limit each IP to 1000 requests per 10-minute window
            standardHeaders: 'draft-7',
            legacyHeaders: false,
            message: {
                success: false,
                message: 'Too many requests from this IP, please try again after 15 minutes',
            },
        }));
    }
    initRouters() {
        this.app.get('/', (_req, res) => {
            res.send(`Server is running healthy 🚀`);
        });
        this.app.get('/health', (_req, res) => {
            res
                .status(200)
                .json({ status: 'UP', timestamp: new Date().toISOString() });
        });
        this.app.use('/api/v1', new router_1.default().router);
    }
    notFoundRouter() {
        this.app.use('*', (_req, _res, next) => {
            next(new customError_1.default('Endpoint not found', 404));
        });
    }
    errorHandle() {
        this.app.use(new errorHandler_1.default().handleErrors);
    }
    disableXPoweredBy() {
        this.app.disable('x-powered-by');
    }
}
exports.default = App;
