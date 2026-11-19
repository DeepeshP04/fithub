import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { pool } from '../config/db.js';
import { requireFounder, requirePermission } from '../middleware/authenticate.js';
import { asyncHandler, HttpError } from '../utils/errors.js';
import { writeActivity } from '../utils/activity-log.js';

const router = Router();
const password = z.string().min(12).max(200);
const createSchema = z.object({
  full_name:z.string().trim().min(2).max(120),
  email:z.string().trim().email().max(190),
  password,
  role:z.enum(['Founder','Manager']),
}).strict();
const updateSchema = z.object({
  full_name:z.string().trim().min(2).max(120).optional(),
  email:z.string().trim().email().max(190).optional(),
  password:password.optional(),
  role:z.enum(['Founder','Manager']).optional(),
  is_active:z.boolean().optional(),
}).strict();

router.get('/', requirePermission('users.view'), requireFounder, asyncHandler(async (req, res) => {
  const [rows] = await pool.execute(
    `SELECT u.id, u.full_name, u.email, u.is_active, u.last_login_at, u.created_at, r.name AS role
       FROM admin_users u JOIN roles r ON r.id = u.role_id
      ORDER BY u.created_at DESC`
  );
  res.json({ items:rows });
}));

router.post('/', requirePermission('users.create'), requireFounder, asyncHandler(async (req, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) throw new HttpError(400, 'Enter a valid user name, email, role, and password of at least 12 characters.');
  const value = parsed.data;
  const id = randomUUID();
  const [roles] = await pool.execute('SELECT id FROM roles WHERE name = ? LIMIT 1', [value.role]);
  if (!roles.length) throw new HttpError(400, 'The selected role is unavailable.');
  const hash = await bcrypt.hash(value.password, 12);
  try {
    await pool.execute(
      'INSERT INTO admin_users (id, role_id, full_name, email, password_hash) VALUES (?, ?, ?, ?, ?)',
      [id, roles[0].id, value.full_name, value.email.toLowerCase(), hash]
    );
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'An admin account with that email already exists.');
    throw error;
  }
  await writeActivity({ userId:req.auth.id, action:'users.create', entityType:'admin_user', entityId:id, metadata:{ role:value.role }, ip:req.ip });
  res.status(201).json({ id, full_name:value.full_name, email:value.email.toLowerCase(), role:value.role, is_active:1 });
}));

router.patch('/:id', requirePermission('users.edit'), requireFounder, asyncHandler(async (req, res) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success || Object.keys(parsed.data || {}).length === 0) throw new HttpError(400, 'Provide valid account fields to update.');
  const changes = parsed.data;
  const connection = await pool.getConnection();
  let updated;
  try {
    await connection.beginTransaction();
    const [targetRows] = await connection.execute(
      `SELECT u.id, u.role_id, u.is_active, r.name AS role
         FROM admin_users u JOIN roles r ON r.id = u.role_id
        WHERE u.id = ? FOR UPDATE`,
      [req.params.id]
    );
    const target = targetRows[0];
    if (!target) throw new HttpError(404, 'Admin user not found.');
    const [lockedFounders] = await connection.execute(
      `SELECT u.id FROM admin_users u JOIN roles r ON r.id = u.role_id
        WHERE r.name = 'Founder' AND u.is_active = 1 FOR UPDATE`
    );
    const proposedRole = changes.role || target.role;
    const proposedActive = changes.is_active === undefined ? Boolean(target.is_active) : changes.is_active;
    if (target.role === 'Founder' && target.is_active && (proposedRole !== 'Founder' || !proposedActive) && lockedFounders.length <= 1) {
      throw new HttpError(409, 'The last active Founder cannot be demoted or deactivated.');
    }

    const values = {};
    if (changes.full_name !== undefined) values.full_name = changes.full_name;
    if (changes.email !== undefined) values.email = changes.email.toLowerCase();
    if (changes.is_active !== undefined) values.is_active = changes.is_active ? 1 : 0;
    if (changes.role !== undefined) {
      const [roles] = await connection.execute('SELECT id FROM roles WHERE name = ? LIMIT 1', [changes.role]);
      if (!roles.length) throw new HttpError(400, 'The selected role is unavailable.');
      values.role_id = roles[0].id;
    }
    if (changes.password) values.password_hash = await bcrypt.hash(changes.password, 12);
    const columns = Object.keys(values);
    await connection.execute(
      `UPDATE admin_users SET ${columns.map((column) => `\`${column}\` = ?`).join(', ')} WHERE id = ?`,
      [...columns.map((column) => values[column]), req.params.id]
    );
    updated = { id:req.params.id, changes:Object.keys(changes), role:proposedRole };
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    if (error.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'An admin account with that email already exists.');
    throw error;
  } finally {
    connection.release();
  }
  await writeActivity({ userId:req.auth.id, action:'users.edit', entityType:'admin_user', entityId:updated.id, metadata:{ fields:updated.changes, role:updated.role }, ip:req.ip });
  res.json({ id:updated.id, updated:true });
}));

router.delete('/:id', requirePermission('users.delete'), requireFounder, asyncHandler(async (req, res) => {
  if (req.params.id === req.auth.id) throw new HttpError(409, 'Use another active Founder account to remove your own access.');
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [targetRows] = await connection.execute(
      `SELECT u.id, u.is_active, r.name AS role
         FROM admin_users u JOIN roles r ON r.id = u.role_id WHERE u.id = ? FOR UPDATE`,
      [req.params.id]
    );
    const target = targetRows[0];
    if (!target) throw new HttpError(404, 'Admin user not found.');
    if (target.role === 'Founder' && target.is_active) {
      const [founders] = await connection.execute(
        `SELECT u.id FROM admin_users u JOIN roles r ON r.id = u.role_id
          WHERE r.name = 'Founder' AND u.is_active = 1 FOR UPDATE`
      );
      if (founders.length <= 1) throw new HttpError(409, 'The last active Founder cannot be deleted.');
    }
    await connection.execute('DELETE FROM admin_users WHERE id = ?', [req.params.id]);
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  await writeActivity({ userId:req.auth.id, action:'users.delete', entityType:'admin_user', entityId:req.params.id, ip:req.ip });
  res.status(204).end();
}));

export default router;
