import { Router } from 'express';
import { pool } from '../config/db.js';
import { requirePermission } from '../middleware/authenticate.js';
import { asyncHandler } from '../utils/errors.js';

const router = Router();
router.get('/', requirePermission('logs.view'), asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 30));
  const offset = (page - 1) * limit;
  const [items] = await pool.execute(
    `SELECT l.id, l.action, l.entity_type, l.entity_id, l.metadata, l.ip_address, l.created_at, u.full_name AS actor
       FROM activity_logs l LEFT JOIN admin_users u ON u.id = l.admin_user_id
      ORDER BY l.created_at DESC LIMIT ? OFFSET ?`,
    [limit, offset]
  );
  const [[{ total }]] = await pool.execute('SELECT COUNT(*) AS total FROM activity_logs');
  res.json({ items, pagination:{ page, limit, total, pages:Math.ceil(total / limit) } });
}));
export default router;
