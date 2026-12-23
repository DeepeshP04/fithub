import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { pool } from '../config/db.js';
import { STAFF_ROLES } from '../config/permissions.js';
import { requirePermission } from '../middleware/authenticate.js';
import { asyncHandler, HttpError } from '../utils/errors.js';
import { writeActivity } from '../utils/activity-log.js';
import { canManageStaffRole, createStaffProfile } from '../services/staff-profiles.js';

const router = Router();
const password = z.string().min(12).max(200);
const createSchema = z.object({
  full_name:z.string().trim().min(2).max(120),
  email:z.string().trim().email().max(190),
  password,
  role:z.enum(STAFF_ROLES),
}).strict();
const updateSchema = z.object({
  full_name:z.string().trim().min(2).max(120).optional(),
  email:z.string().trim().email().max(190).optional(),
  role:z.enum(STAFF_ROLES).optional(),
  is_active:z.boolean().optional(),
}).strict().refine((value) => Object.keys(value).length > 0);

function safeId(value) {
  const id = Number(value);
  if (!/^\d+$/.test(String(value)) || !Number.isSafeInteger(id) || id < 1) {
    throw new HttpError(400, 'Invalid staff ID.');
  }
  return id;
}

function staffScope(actor) {
  return actor.role === 'Founder'
    ? "r.name IN ('Manager','Trainer','Physiotherapist')"
    : "r.name IN ('Trainer','Physiotherapist')";
}

async function findStaff(id, actor, connection = pool, lock = false) {
  const lockClause = lock ? ' FOR UPDATE' : '';
  const [rows] = await connection.execute(
    `SELECT p.id, p.staff_code, u.id AS account_id, u.full_name, u.email, u.is_active,
            u.last_login_at, u.created_at, r.name AS role
       FROM staff_profiles p
       JOIN admin_users u ON u.id = p.admin_user_id
       JOIN roles r ON r.id = u.role_id
      WHERE p.id = ? AND ${staffScope(actor)}
      LIMIT 1${lockClause}`,
    [id]
  );
  return rows[0] || null;
}

router.get('/', requirePermission('staff.view'), asyncHandler(async (req, res) => {
  const requestedPage = Number.parseInt(req.query.page, 10);
  const requestedLimit = Number.parseInt(req.query.limit, 10);
  const limit = Number.isSafeInteger(requestedLimit) ? Math.min(100, Math.max(1, requestedLimit)) : 20;
  const maxPage = Math.floor(Number.MAX_SAFE_INTEGER / limit);
  const page = Number.isSafeInteger(requestedPage) ? Math.min(maxPage, Math.max(1, requestedPage)) : 1;
  const offset = (page - 1) * limit;
  const clauses = [staffScope(req.auth)];
  const parameters = [];
  const search = String(req.query.q || '').trim().slice(0, 120);
  if (search) {
    clauses.push('(u.full_name LIKE ? OR u.email LIKE ? OR p.staff_code LIKE ?)');
    parameters.push(`%${search}%`,`%${search}%`,`%${search}%`);
  }
  if (req.query.role) {
    if (!STAFF_ROLES.includes(req.query.role)) throw new HttpError(400, 'Invalid staff role filter.');
    if (!canManageStaffRole(req.auth.role, req.query.role)) throw new HttpError(403, 'You cannot view that staff role.');
    clauses.push('r.name = ?');
    parameters.push(req.query.role);
  }
  if (req.query.status) {
    if (!['active','inactive'].includes(req.query.status)) throw new HttpError(400, 'Invalid staff status filter.');
    clauses.push('u.is_active = ?');
    parameters.push(req.query.status === 'active' ? 1 : 0);
  }
  const where = `WHERE ${clauses.join(' AND ')}`;
  const [items] = await pool.execute(
    `SELECT p.id, p.staff_code, u.id AS account_id, u.full_name, u.email, u.is_active,
            u.last_login_at, u.created_at, r.name AS role
       FROM staff_profiles p
       JOIN admin_users u ON u.id = p.admin_user_id
       JOIN roles r ON r.id = u.role_id
       ${where}
      ORDER BY p.id DESC
      LIMIT ? OFFSET ?`,
    [...parameters,limit,offset]
  );
  const [[{ total }]] = await pool.execute(
    `SELECT COUNT(*) AS total
       FROM staff_profiles p
       JOIN admin_users u ON u.id = p.admin_user_id
       JOIN roles r ON r.id = u.role_id
       ${where}`,
    parameters
  );
  res.json({ items, pagination:{ page, limit, total:Number(total), pages:Math.ceil(total / limit) } });
}));

router.get('/:id', requirePermission('staff.view'), asyncHandler(async (req, res) => {
  const staff = await findStaff(safeId(req.params.id), req.auth);
  if (!staff) throw new HttpError(404, 'Staff profile not found.');
  res.json(staff);
}));

router.post('/', requirePermission('staff.create'), asyncHandler(async (req, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) throw new HttpError(400, 'Enter a valid name, email, password, and staff role.');
  const value = parsed.data;
  if (!canManageStaffRole(req.auth.role, value.role)) throw new HttpError(403, 'You cannot create an account with that staff role.');

  const [roles] = await pool.execute('SELECT id FROM roles WHERE name = ? LIMIT 1', [value.role]);
  if (!roles.length) throw new HttpError(400, 'The selected staff role is not initialized.');
  const accountId = randomUUID();
  const passwordHash = await bcrypt.hash(value.password, 12);
  const connection = await pool.getConnection();
  let staff;
  try {
    await connection.beginTransaction();
    await connection.execute(
      'INSERT INTO admin_users (id, role_id, full_name, email, password_hash) VALUES (?, ?, ?, ?, ?)',
      [accountId,roles[0].id,value.full_name,value.email.toLowerCase(),passwordHash]
    );
    staff = await createStaffProfile(accountId, connection);
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    if (error.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'An account with that email already exists.');
    throw error;
  } finally {
    connection.release();
  }
  await writeActivity({ userId:req.auth.id, action:'staff.create', entityType:'staff_profile', entityId:staff.id, metadata:{ role:staff.role }, ip:req.ip });
  res.status(201).json({ ...staff, full_name:value.full_name, email:value.email.toLowerCase(), is_active:1 });
}));

router.patch('/:id', requirePermission('staff.edit'), asyncHandler(async (req, res) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) throw new HttpError(400, 'Provide valid staff fields to update.');
  const changes = parsed.data;
  if (changes.is_active !== undefined && !req.auth.permissions.has('staff.deactivate')) {
    throw new HttpError(403, 'You do not have permission to deactivate staff accounts.');
  }

  const connection = await pool.getConnection();
  let updated;
  try {
    await connection.beginTransaction();
    const id = safeId(req.params.id);
    const staff = await findStaff(id, req.auth, connection, true);
    if (!staff) throw new HttpError(404, 'Staff profile not found.');
    if (!canManageStaffRole(req.auth.role, staff.role)) throw new HttpError(403, 'You cannot manage this staff role.');
    const role = changes.role || staff.role;
    if (!canManageStaffRole(req.auth.role, role)) throw new HttpError(403, 'You cannot assign that staff role.');

    const values = {};
    if (changes.full_name !== undefined) values.full_name = changes.full_name;
    if (changes.email !== undefined) values.email = changes.email.toLowerCase();
    if (changes.is_active !== undefined) values.is_active = changes.is_active ? 1 : 0;
    if (changes.role !== undefined) {
      const [roles] = await connection.execute('SELECT id FROM roles WHERE name = ? LIMIT 1', [changes.role]);
      if (!roles.length) throw new HttpError(400, 'The selected staff role is not initialized.');
      values.role_id = roles[0].id;
    }
    const columns = Object.keys(values);
    if (columns.length) {
      await connection.execute(
        `UPDATE admin_users SET ${columns.map((column) => `\`${column}\` = ?`).join(', ')} WHERE id = ?`,
        [...columns.map((column) => values[column]),staff.account_id]
      );
    }
    updated = { id:staff.id, role };
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    if (error.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'An account with that email already exists.');
    throw error;
  } finally {
    connection.release();
  }
  await writeActivity({
    userId:req.auth.id,
    action:changes.is_active === false ? 'staff.deactivated' : changes.is_active === true ? 'staff.activated' : 'staff.edit',
    entityType:'staff_profile',
    entityId:updated.id,
    metadata:{ fields:Object.keys(changes), role:updated.role },
    ip:req.ip,
  });
  res.json({ id:updated.id, updated:true });
}));

export default router;
