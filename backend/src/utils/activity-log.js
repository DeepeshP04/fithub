import { pool } from '../config/db.js';

export async function writeActivity({ userId = null, action, entityType = null, entityId = null, metadata = null, ip = null }) {
  await pool.execute(
    'INSERT INTO activity_logs (admin_user_id, action, entity_type, entity_id, metadata, ip_address) VALUES (?, ?, ?, ?, ?, ?)',
    [userId, action, entityType, entityId == null ? null : String(entityId), metadata ? JSON.stringify(metadata) : null, ip]
  );
}
