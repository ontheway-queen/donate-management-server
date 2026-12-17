import App from './app/app';
import config from './config/config';
import { CrashTracker } from './utils/requestLogger/crashTracker';

// Initialize crash tracking process handlers
CrashTracker.getInstance().initProcessHandlers();

const app = new App(config.PORT);
app.startServer();

export default app.app;
