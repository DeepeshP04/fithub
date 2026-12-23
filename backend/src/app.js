import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import authRouter from './routes/auth.js';
import publicRouter from './routes/public.js';
import adminContentRouter from './routes/admin-content.js';
import dashboardRouter from './routes/dashboard.js';
import settingsRouter from './routes/settings.js';
import usersRouter from './routes/admin-users.js';
import permissionsRouter from './routes/permissions.js';
import activityLogsRouter from './routes/activity-logs.js';
import uploadsRouter from './routes/uploads.js';
import staffRouter from './routes/staff.js';
import clientsRouter from './routes/clients.js';
import clientAssessmentsRouter from './routes/client-assessments.js';
import { authenticate, csrfProtection } from './middleware/authenticate.js';
import { asyncHandler, HttpError } from './utils/errors.js';

const app = express();
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const uploadsDirectory = path.resolve(process.env.UPLOADS_DIR || path.join(currentDirectory, '..', 'uploads'));
const allowedOrigins = (
  process.env.FRONTEND_ORIGIN ||
  'http://localhost:5173,http://localhost:5174,https://fithub-taupe-alpha.vercel.app'
)
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);
  
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({
  credentials:true,
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    callback(new HttpError(403, 'Origin is not allowed.'));
  },
}));
app.use(express.json({ limit:'1mb', type:'application/json' }));
app.use(cookieParser());
app.use((req, res, next) => {
  const started = Date.now();
  res.on('finish', () => {
    console.info(JSON.stringify({
      level:'info',
      method:req.method,
      path:req.path,
      status:res.statusCode,
      durationMs:Date.now() - started,
      ip:req.ip,
    }));
  });
  next();
});

app.get('/api/health', (req, res) => res.json({ status:'ok' }));
app.use('/uploads', express.static(uploadsDirectory, { dotfiles:'deny', index:false, maxAge:'1d' }));
app.use('/api/auth', authRouter);
app.use('/api/public', publicRouter);

const protectedAdmin = express.Router();
protectedAdmin.use(authenticate, csrfProtection);
protectedAdmin.use('/dashboard', dashboardRouter);
protectedAdmin.use('/settings', settingsRouter);
protectedAdmin.use('/staff', staffRouter);
protectedAdmin.use('/clients/:clientId/assessments', clientAssessmentsRouter);
protectedAdmin.use('/clients', clientsRouter);
protectedAdmin.use('/', adminContentRouter);
app.use('/api/admin', protectedAdmin);

const protectedUsers = express.Router();
protectedUsers.use(authenticate, csrfProtection, usersRouter);
app.use('/api/admin-users', protectedUsers);

const protectedPermissions = express.Router();
protectedPermissions.use(authenticate, csrfProtection, permissionsRouter);
app.use('/api/permissions', protectedPermissions);

const protectedActivityLogs = express.Router();
protectedActivityLogs.use(authenticate, activityLogsRouter);
app.use('/api/activity-logs', protectedActivityLogs);

const protectedUploads = express.Router();
protectedUploads.use(authenticate, csrfProtection, uploadsRouter);
app.use('/api/uploads', protectedUploads);

app.use((req, res, next) => next(new HttpError(404, 'The requested API route was not found.')));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = Number(error.status) || (error.code === 'ER_DUP_ENTRY' ? 409 : error.code === 'ENOENT' ? 404 : 500);
  if (status >= 500) console.error(JSON.stringify({ level:'error', message:error.message, path:req.path }));
  res.status(status).json({
    error:status >= 500 && process.env.NODE_ENV === 'production' ? 'An unexpected server error occurred.' : error.message,
    ...(error.details ? { details:error.details } : {}),
  });
});

export default app;
