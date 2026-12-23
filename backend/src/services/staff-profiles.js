import { STAFF_ID_PREFIXES } from '../config/permissions.js';
import { pool } from '../config/db.js';
import { HttpError } from '../utils/errors.js';

export function canManageStaffRole(actorRole, staffRole) {
  return actorRole === 'Founder' ||
    (actorRole === 'Manager' && ['Trainer','Physiotherapist'].includes(staffRole));
}

export function formatStaffCode(role, id) {
  const prefix = Object.prototype.hasOwnProperty.call(STAFF_ID_PREFIXES, role)
    ? STAFF_ID_PREFIXES[role]
    : null;
  if (!prefix) throw new HttpError(400, 'A staff profile requires a Manager, Trainer, or Physiotherapist role.');
  if (!Number.isSafeInteger(Number(id)) || Number(id) < 1) throw new HttpError(400, 'Invalid staff profile ID.');
  return `${prefix}-${String(id).padStart(6, '0')}`;
}

export async function createStaffProfile(adminUserId, transactionConnection) {
  const ownsConnection = !transactionConnection;
  const connection = transactionConnection || await pool.getConnection();
  try {
    if (ownsConnection) await connection.beginTransaction();
    const [users] = await connection.execute(
      `SELECT r.name AS role
         FROM admin_users u
         JOIN roles r ON r.id = u.role_id
        WHERE u.id = ?
        FOR UPDATE`,
      [adminUserId]
    );
    if (!users.length) throw new HttpError(404, 'Staff account not found.');

    const role = users[0].role;
    if (!Object.prototype.hasOwnProperty.call(STAFF_ID_PREFIXES, role)) {
      throw new HttpError(400, 'A staff profile requires a Manager, Trainer, or Physiotherapist role.');
    }

    const [existing] = await connection.execute(
      'SELECT id FROM staff_profiles WHERE admin_user_id = ? LIMIT 1',
      [adminUserId]
    );
    if (existing.length) throw new HttpError(409, 'This account already has a staff profile.');

    const [result] = await connection.execute(
      'INSERT INTO staff_profiles (admin_user_id) VALUES (?)',
      [adminUserId]
    );
    const staffCode = formatStaffCode(role, result.insertId);
    await connection.execute(
      'UPDATE staff_profiles SET staff_code = ? WHERE id = ?',
      [staffCode,result.insertId]
    );
    if (ownsConnection) await connection.commit();
    return { id:result.insertId, admin_user_id:adminUserId, staff_code:staffCode, role };
  } catch (error) {
    if (ownsConnection) await connection.rollback();
    if (error.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'A staff profile already exists for this account.');
    throw error;
  } finally {
    if (ownsConnection) connection.release();
  }
}
