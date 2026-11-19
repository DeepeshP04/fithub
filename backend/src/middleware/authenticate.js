import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { HttpError, asyncHandler } from '../utils/errors.js';

export const authenticate = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.fithub_admin_session;
  if (!token) throw new HttpError(401, 'Authentication required.');
  let claims;
  try {
    claims = jwt.verify(token, process.env.JWT_SECRET, {
      issuer: 'fithub-api',
      audience: 'fithub-admin',
    });
  } catch {
    throw new HttpError(401, 'Your session has expired. Sign in again.');
  }
  const [rows] = await pool.execute(
    `SELECT u.id, u.full_name, u.email, u.is_active, r.id AS role_id, r.name AS role_name,
            s.csrf_token, s.expires_at
       FROM admin_sessions s
       JOIN admin_users u ON u.id = s.admin_user_id
       JOIN roles r ON r.id = u.role_id
      WHERE s.id = ? AND s.admin_user_id = ? AND s.revoked_at IS NULL AND s.expires_at > UTC_TIMESTAMP()`,
    [claims.sid, claims.sub]
  );
  const session = rows[0];
  if (!session || !session.is_active || session.csrf_token !== claims.csrf) {
    throw new HttpError(401, 'Your session is no longer active.');
  }
  const [permissions] = await pool.execute(
    `SELECT p.name FROM permissions p
       JOIN role_permissions rp ON rp.permission_id = p.id
      WHERE rp.role_id = ?`,
    [session.role_id]
  );
  req.auth = {
    id:session.id,
    fullName:session.full_name,
    email:session.email,
    roleId:session.role_id,
    role:session.role_name,
    csrfToken:session.csrf_token,
    permissions:new Set(permissions.map((item) => item.name)),
  };
  req.sessionId = claims.sid;
  next();
});

export function requirePermission(permission) {
  return function permissionGuard(req, res, next) {
    if (!req.auth?.permissions.has(permission)) {
      return next(new HttpError(403, 'You do not have permission to perform this action.'));
    }
    next();
  };
}

export function requireFounder(req, res, next) {
  if (req.auth?.role !== 'Founder' || !req.auth.permissions.has('users.permissions')) {
    return next(new HttpError(403, 'This action is restricted to a Founder.'));
  }
  next();
}

export function csrfProtection(req, res, next) {
  if (['GET','HEAD','OPTIONS'].includes(req.method)) return next();
  const token = req.get('x-csrf-token');
  if (!req.auth || !token || token !== req.auth.csrfToken) {
    return next(new HttpError(403, 'CSRF validation failed.'));
  }
  next();
}
