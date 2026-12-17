import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Application, NextFunction, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import { Server, createServer } from 'http';
import morgan from 'morgan';
import ErrorHandler from '../middleware/errorHandler/errorHandler';
import CustomError from '../utils/lib/customError';
import { origin } from '../utils/miscellaneous/cors';
import RootRouter from './router';
import { requestLoggerMiddleware } from '../middleware/requestLogger/requestLogger';

class App {
  public app: Application = express();
  private server: Server;
  private port: number;
  private origin: string[];

  constructor(port: number) {
    this.server = createServer(this.app);
    this.origin = origin;
    this.port = port;
    this.initMiddleware();
    this.initRouters();
    this.notFoundRouter();
    this.errorHandle();
    this.disableXPoweredBy();
  }

  public async startServer() {
    this.server.listen(this.port, () => {
      console.log(
        `Backend Application server started successfully on port: ${this.port} 🚀`,
      );
    });
  }

  private initMiddleware() {
    this.app.set('trust proxy', 1);
    this.app.use(
      cors({
        origin: this.origin,
        credentials: true,
        exposedHeaders: ['X-Request-Id'],
      }),
    );
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ limit: '10mb', extended: true }));
    this.app.use(morgan('dev'));
    this.app.use(cookieParser());
    this.app.use(requestLoggerMiddleware);
    this.app.use(
      rateLimit({
        windowMs: 10 * 60 * 1000, // 10 minutes
        limit: 1000, // Limit each IP to 1000 requests per 10-minute window
        standardHeaders: 'draft-7',
        legacyHeaders: false,
        message: {
          success: false,
          message:
            'Too many requests from this IP, please try again after 15 minutes',
        },
      }),
    );
  }

  private initRouters() {
    this.app.get('/', (_req: Request, res: Response) => {
      res.send(`Server is running healthy 🚀`);
    });

    this.app.get('/health', (_req: Request, res: Response) => {
      res
        .status(200)
        .json({ status: 'UP', timestamp: new Date().toISOString() });
    });

    this.app.use('/api/v1', new RootRouter().router);
  }

  private notFoundRouter() {
    this.app.use('*', (_req: Request, _res: Response, next: NextFunction) => {
      next(new CustomError('Endpoint not found', 404));
    });
  }

  private errorHandle() {
    this.app.use(new ErrorHandler().handleErrors);
  }

  private disableXPoweredBy() {
    this.app.disable('x-powered-by');
  }
}

export default App;
