import { Router } from 'express';
import { pool } from '../config/db.js';
import { PERMISSIONS, MANAGER_DEFAULT_PERMISSIONS } from '../config/permissions.js';
import { requireFounder, requirePermission } from '../middleware/authenticate.js';
import { asyncHandler, HttpError } from '../utils/errors.js';
import { writeActivity } from '../utils/activity-log.js';

const router = Router();

router.get('/', requirePermission('users.permissions'), requireFounder, asyncHandler(async (req, res) => {
  const [roles] = await pool.execute(
    `SELECT r.name AS role, p.name AS permission
       FROM roles r LEFT JOIN role_permissions rp ON rp.role_id = r.id
       LEFT JOIN permissions p ON p.id = rp.permission_id
      WHERE r.name IN ('Founder','Manager') ORDER BY r.name, p.name`
  );
  const managerPermissions = roles.filter((item) => item.role === 'Manager' && item.permission).map((item) => item.permission);
  res.json({
    all:PERMISSIONS,
    defaults:MANAGER_DEFAULT_PERMISSIONS,
    roles:{
      Founder:roles.filter((item) => item.role === 'Founder' && item.permission).map((item) => item.permission),
      Manager:managerPermissions,
    },
  });
}));

router.put('/manager', requirePermission('users.permissions'), requireFounder, asyncHandler(async (req, res) => {
  if (!Array.isArray(req.body.permissions) || req.body.permissions.some((item) => typeof item !== 'string')) {
    throw new HttpError(400, 'Permissions must be an array of permission names.');
  }
  const requested = [...new Set(req.body.permissions)];
  const invalid = requested.filter((permission) => !PERMISSIONS.includes(permission));
  if (invalid.length) throw new HttpError(400, 'One or more permissions are invalid.', { permissions:invalid });
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [roles] = await connection.execute("SELECT id FROM roles WHERE name = 'Manager' LIMIT 1 FOR UPDATE");
    const roleId = roles[0]?.id;
    if (!roleId) throw new HttpError(500, 'Manager role is not initialized.');
    await connection.execute('DELETE FROM role_permissions WHERE role_id = ?', [roleId]);
    for (const permission of requested) {
      await connection.execute(
        `INSERT INTO role_permissions (role_id, permission_id)
         SELECT ?, id FROM permissions WHERE name = ?`,
        [roleId, permission]
      );
    }
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  await writeActivity({ userId:req.auth.id, action:'users.permissions.manager_updated', entityType:'role', entityId:'Manager', metadata:{ count:requested.length }, ip:req.ip });
  res.json({ role:'Manager', permissions:requested });
}));

export default router;
