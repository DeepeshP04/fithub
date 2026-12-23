import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../config/db.js';
import { requirePermission } from '../middleware/authenticate.js';
import { asyncHandler, HttpError } from '../utils/errors.js';
import { writeActivity } from '../utils/activity-log.js';
import { formatClientCode, getClientScope } from '../services/client-access.js';

const router = Router();
const emailField = z.string().trim().email().max(190).nullable().optional();
const phoneField = z.string().trim().max(50).nullable().optional();
const staffIdField = z.number().int().positive().nullable().optional();

const createSchema = z.object({
  full_name:z.string().trim().min(2).max(120),
  email:emailField,
  phone:phoneField,
  assigned_staff_profile_id:staffIdField,
}).strict();

const updateSchema = z.object({
  full_name:z.string().trim().min(2).max(120).optional(),
  email:emailField,
  phone:phoneField,
  assigned_staff_profile_id:staffIdField,
  is_active:z.boolean().optional(),
}).strict().refine((value) => Object.keys(value).length > 0);

function safeId(value) {
  const id = Number(value);
  if (!/^\d+$/.test(String(value)) || !Number.isSafeInteger(id) || id < 1) {
    throw new HttpError(400, 'Invalid client ID.');
  }
  return id;
}

const clientSelect = `SELECT c.id, c.client_code, c.full_name, c.email, c.phone,
                             c.assigned_staff_profile_id, c.is_active, c.created_at,
                             p.staff_code AS assigned_staff_code,
                             u.full_name AS assigned_staff_name, r.name AS assigned_staff_role
                        FROM clients c
                        LEFT JOIN staff_profiles p ON p.id = c.assigned_staff_profile_id
                        LEFT JOIN admin_users u ON u.id = p.admin_user_id
                        LEFT JOIN roles r ON r.id = u.role_id`;

async function findClient(id, actor, connection = pool, lock = false) {
  const scope = getClientScope(actor);
  const [rows] = await connection.execute(
    `${clientSelect}
      WHERE c.id = ? AND ${scope.clause}
      LIMIT 1${lock ? ' FOR UPDATE' : ''}`,
    [id,...scope.parameters]
  );
  return rows[0] || null;
}

async function validateAssignedStaff(profileId, connection) {
  if (profileId == null) return null;
  const [rows] = await connection.execute(
    `SELECT p.id
       FROM staff_profiles p
       JOIN admin_users u ON u.id = p.admin_user_id
       JOIN roles r ON r.id = u.role_id
      WHERE p.id = ? AND u.is_active = 1
        AND r.name IN ('Trainer','Physiotherapist')
      FOR UPDATE`,
    [profileId]
  );
  if (!rows.length) throw new HttpError(400, 'Select an active Trainer or Physiotherapist.');
  return rows[0].id;
}

router.get('/staff-options', requirePermission('clients.assign'), asyncHandler(async (_req, res) => {
  const [items] = await pool.execute(
    `SELECT p.id, p.staff_code, u.full_name, r.name AS role
       FROM staff_profiles p
       JOIN admin_users u ON u.id = p.admin_user_id
       JOIN roles r ON r.id = u.role_id
      WHERE u.is_active = 1 AND r.name IN ('Trainer','Physiotherapist')
      ORDER BY u.full_name ASC`
  );
  res.json({ items });
}));

router.get('/', requirePermission('clients.view'), asyncHandler(async (req, res) => {
  const requestedPage = Number.parseInt(req.query.page, 10);
  const requestedLimit = Number.parseInt(req.query.limit, 10);
  const limit = Number.isSafeInteger(requestedLimit) ? Math.min(100, Math.max(1, requestedLimit)) : 20;
  const maxPage = Math.floor(Number.MAX_SAFE_INTEGER / limit);
  const page = Number.isSafeInteger(requestedPage) ? Math.min(maxPage, Math.max(1, requestedPage)) : 1;
  const offset = (page - 1) * limit;
  const scope = getClientScope(req.auth);
  const clauses = [scope.clause];
  const parameters = [...scope.parameters];
  const search = String(req.query.q || '').trim().slice(0, 120);
  if (search) {
    clauses.push('(c.client_code LIKE ? OR c.full_name LIKE ? OR c.email LIKE ? OR c.phone LIKE ? OR u.full_name LIKE ?)');
    parameters.push(`%${search}%`,`%${search}%`,`%${search}%`,`%${search}%`,`%${search}%`);
  }
  if (req.query.status) {
    if (!['active','inactive'].includes(req.query.status)) throw new HttpError(400, 'Invalid client status filter.');
    clauses.push('c.is_active = ?');
    parameters.push(req.query.status === 'active' ? 1 : 0);
  }
  const where = `WHERE ${clauses.join(' AND ')}`;
  const [items] = await pool.execute(
    `${clientSelect}
      ${where}
      ORDER BY c.id DESC
      LIMIT ? OFFSET ?`,
    [...parameters,limit,offset]
  );
  const [[{ total }]] = await pool.execute(
    `SELECT COUNT(*) AS total
       FROM clients c
       LEFT JOIN staff_profiles p ON p.id = c.assigned_staff_profile_id
       LEFT JOIN admin_users u ON u.id = p.admin_user_id
       ${where}`,
    parameters
  );
  res.json({ items, pagination:{ page, limit, total:Number(total), pages:Math.ceil(total / limit) } });
}));

router.get('/:id', requirePermission('clients.view'), asyncHandler(async (req, res) => {
  const client = await findClient(safeId(req.params.id), req.auth);
  if (!client) throw new HttpError(404, 'Client record not found.');
  res.json(client);
}));

router.post('/', requirePermission('clients.create'), asyncHandler(async (req, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) throw new HttpError(400, 'Enter a valid client name, email, phone, and staff assignment.');
  const value = parsed.data;
  if (value.assigned_staff_profile_id != null && !req.auth.permissions.has('clients.assign')) {
    throw new HttpError(403, 'You do not have permission to assign staff to this client.');
  }

  const connection = await pool.getConnection();
  let clientId;
  let transactionStarted = false;
  try {
    await connection.beginTransaction();
    transactionStarted = true;
    const assignedStaffId = await validateAssignedStaff(value.assigned_staff_profile_id, connection);
    const [result] = await connection.execute(
      `INSERT INTO clients (full_name, email, phone, assigned_staff_profile_id)
       VALUES (?, ?, ?, ?)`,
      [
        value.full_name,
        value.email?.toLowerCase() || null,
        value.phone || null,
        assignedStaffId,
      ]
    );
    clientId = result.insertId;
    await connection.execute(
      'UPDATE clients SET client_code = ? WHERE id = ?',
      [formatClientCode(clientId),clientId]
    );
    await connection.commit();
    transactionStarted = false;
  } catch (error) {
    if (transactionStarted) await connection.rollback();
    if (error.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'A client record with that ID already exists.');
    throw error;
  } finally {
    connection.release();
  }

  await writeActivity({
    userId:req.auth.id,
    action:'clients.create',
    entityType:'client',
    entityId:clientId,
    metadata:{ assigned_staff_profile_id:value.assigned_staff_profile_id ?? null },
    ip:req.ip,
  });
  res.status(201).json(await findClient(clientId, req.auth));
}));

router.patch('/:id', requirePermission('clients.edit'), asyncHandler(async (req, res) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) throw new HttpError(400, 'Provide valid client fields to update.');
  const changes = parsed.data;
  if (changes.is_active !== undefined && !req.auth.permissions.has('clients.deactivate')) {
    throw new HttpError(403, 'You do not have permission to deactivate client records.');
  }
  if (changes.assigned_staff_profile_id !== undefined && !req.auth.permissions.has('clients.assign')) {
    throw new HttpError(403, 'You do not have permission to assign staff to this client.');
  }

  const connection = await pool.getConnection();
  let updated;
  let transactionStarted = false;
  try {
    await connection.beginTransaction();
    transactionStarted = true;
    const client = await findClient(safeId(req.params.id), req.auth, connection, true);
    if (!client) throw new HttpError(404, 'Client record not found.');
    const values = {};
    if (changes.full_name !== undefined) values.full_name = changes.full_name;
    if (changes.email !== undefined) values.email = changes.email?.toLowerCase() || null;
    if (changes.phone !== undefined) values.phone = changes.phone || null;
    if (changes.is_active !== undefined) values.is_active = changes.is_active ? 1 : 0;
    if (changes.assigned_staff_profile_id !== undefined) {
      values.assigned_staff_profile_id = await validateAssignedStaff(changes.assigned_staff_profile_id, connection);
    }
    const columns = Object.keys(values);
    if (columns.length) {
      await connection.execute(
        `UPDATE clients SET ${columns.map((column) => `\`${column}\` = ?`).join(', ')} WHERE id = ?`,
        [...columns.map((column) => values[column]),client.id]
      );
    }
    updated = {
      id:client.id,
      previousStaffId:client.assigned_staff_profile_id,
      assignedStaffId:Object.hasOwn(values,'assigned_staff_profile_id')
        ? values.assigned_staff_profile_id
        : client.assigned_staff_profile_id,
    };
    await connection.commit();
    transactionStarted = false;
  } catch (error) {
    if (transactionStarted) await connection.rollback();
    if (error.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'A client record with that ID already exists.');
    throw error;
  } finally {
    connection.release();
  }

  await writeActivity({
    userId:req.auth.id,
    action:changes.is_active === false ? 'clients.deactivated' : changes.is_active === true ? 'clients.activated' : 'clients.edit',
    entityType:'client',
    entityId:updated.id,
    metadata:{
      fields:Object.keys(changes),
      assignment:{ from:updated.previousStaffId, to:updated.assignedStaffId },
    },
    ip:req.ip,
  });
  res.json(await findClient(updated.id, req.auth));
}));

export default router;
