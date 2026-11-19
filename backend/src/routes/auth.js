import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomBytes, randomUUID } from 'node:crypto';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { pool } from '../config/db.js';
import { authenticate, csrfProtection } from '../middleware/authenticate.js';
import { asyncHandler, HttpError } from '../utils/errors.js';
import { writeActivity } from '../utils/activity-log.js';

const router = Router();
const dummyPasswordHash = bcrypt.hashSync(randomBytes(32).toString('hex'), 12);
const loginLimiter = rateLimit({
  windowMs:15 * 60 * 1000,
  limit:8,
  standardHeaders:'draft-8',
  legacyHeaders:false,
  message:{ error:'Too many sign-in attempts. Try again later.' },
});
const loginSchema = z.object({
  email:z.string().email().max(190),
  password:z.string().min(1).max(200),
}).strict();
const cookieOptions = () => ({
  httpOnly:true,
  secure:process.env.NODE_ENV === 'production',
  sameSite:process.env.COOKIE_SAME_SITE || 'strict',
  path:'/api',
  domain:process.env.COOKIE_DOMAIN || undefined,
});
const SESSION_MS = 8 * 60 * 60 * 1000;

router.post('/login', loginLimiter, asyncHandler(async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) throw new HttpError(400, 'Enter a valid email and password.');
  const email = parsed.data.email.toLowerCase();
  const [rows] = await pool.execute(
    `SELECT u.id, u.full_name, u.email, u.password_hash, u.is_active, r.id AS role_id, r.name AS role_name
       FROM admin_users u JOIN roles r ON r.id = u.role_id WHERE u.email = ? LIMIT 1`,
    [email]
  );
  const user = rows[0];
  const passwordMatches = user
    ? await bcrypt.compare(parsed.data.password, user.password_hash)
    : await bcrypt.compare(parsed.data.password, dummyPasswordHash);
  if (!user || !user.is_active || !passwordMatches) throw new HttpError(401, 'Email or password is incorrect.');

  const sessionId = randomUUID();
  const csrfToken = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_MS);
  const token = jwt.sign(
    { sid:sessionId, csrf:csrfToken },
    process.env.JWT_SECRET,
    { subject:user.id, expiresIn:'8h', issuer:'fithub-api', audience:'fithub-admin', jwtid:sessionId }
  );
  await pool.execute(
    'INSERT INTO admin_sessions (id, admin_user_id, csrf_token, expires_at) VALUES (?, ?, ?, ?)',
    [sessionId, user.id, csrfToken, expiresAt]
  );
  await pool.execute('UPDATE admin_users SET last_login_at = UTC_TIMESTAMP() WHERE id = ?', [user.id]);
  res.cookie('fithub_admin_session', token, { ...cookieOptions(), maxAge:SESSION_MS });
  await writeActivity({ userId:user.id, action:'auth.login', ip:req.ip });
  res.json({ user:{ id:user.id, fullName:user.full_name, email:user.email, role:user.role_name }, csrfToken });
}));

router.get('/me', authenticate, asyncHandler(async (req, res) => {
  res.json({
    user:{ id:req.auth.id, fullName:req.auth.fullName, email:req.auth.email, role:req.auth.role },
    permissions:[...req.auth.permissions],
    csrfToken:req.auth.csrfToken,
  });
}));

router.post('/logout', authenticate, csrfProtection, asyncHandler(async (req, res) => {
  await pool.execute('UPDATE admin_sessions SET revoked_at = UTC_TIMESTAMP() WHERE id = ?', [req.sessionId]);
  res.clearCookie('fithub_admin_session', cookieOptions());
  await writeActivity({ userId:req.auth.id, action:'auth.logout', ip:req.ip });
  res.status(204).end();
}));

const passwordSchema = z.object({
  currentPassword:z.string().min(1).max(200),
  newPassword:z.string().min(12).max(200),
}).strict();

router.post('/change-password', authenticate, csrfProtection, asyncHandler(async (req, res) => {
  const parsed = passwordSchema.safeParse(req.body);
  if (!parsed.success) throw new HttpError(400, 'New password must contain at least 12 characters.');
  const [rows] = await pool.execute('SELECT password_hash FROM admin_users WHERE id = ? LIMIT 1', [req.auth.id]);
  if (!await bcrypt.compare(parsed.data.currentPassword, rows[0].password_hash)) {
    throw new HttpError(400, 'Current password is incorrect.');
  }
  const hash = await bcrypt.hash(parsed.data.newPassword, 12);
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.execute('UPDATE admin_users SET password_hash = ? WHERE id = ?', [hash, req.auth.id]);
    await connection.execute('UPDATE admin_sessions SET revoked_at = UTC_TIMESTAMP() WHERE admin_user_id = ?', [req.auth.id]);
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  res.clearCookie('fithub_admin_session', cookieOptions());
  await writeActivity({ userId:req.auth.id, action:'auth.password_changed', ip:req.ip });
  res.status(204).end();
}));

export default router;
