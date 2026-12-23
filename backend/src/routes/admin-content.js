import { Router } from 'express';
import { pool } from '../config/db.js';
import { getEntity, getEntityPermission, getEntityReadFilter } from '../config/entities.js';
import { requirePermission } from '../middleware/authenticate.js';
import { asyncHandler, HttpError } from '../utils/errors.js';
import { writeActivity } from '../utils/activity-log.js';
import { validateEntityInput } from '../validators/entity.js';

const router = Router();
const safeId = (id) => {
  if (!/^\d+$/.test(String(id))) throw new HttpError(400, 'Invalid record ID.');
  return id;
};
const sqlValue = (value, definition) => definition.type === 'json' && value != null ? JSON.stringify(value) : value;

router.get('/:resource', asyncHandler(async (req, res, next) => {
  const entity = getEntity(req.params.resource);
  if (!entity) return next();
  const permission = getEntityPermission(entity, 'view');
  if (!permission || !req.auth.permissions.has(permission)) throw new HttpError(403, 'You do not have permission to view this content.');
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const offset = (page - 1) * limit;
  const clauses = [];
  const parameters = [];
  const readFilter = getEntityReadFilter(entity,req.auth);
  if (readFilter) {
    clauses.push(`(${readFilter.where})`);
    parameters.push(...readFilter.parameters);
  }
  const search = String(req.query.q || '').trim().slice(0, 120);
  if (search) {
    clauses.push(`(${entity.search.map((column) => `\`${column}\` LIKE ?`).join(' OR ')})`);
    parameters.push(...entity.search.map(() => `%${search}%`));
  }
  const statusField = entity.fields.find((item) => item.name === 'publication_status')
    ? 'publication_status'
    : entity.fields.find((item) => item.name === 'status')?.name;
  if (req.query.status && statusField) {
    clauses.push(`\`${statusField}\` = ?`);
    parameters.push(String(req.query.status).slice(0, 30));
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const sort = entity.fields.some((item) => item.name === 'display_order') ? 'display_order' : entity.fields.some((item) => item.name === 'submitted_at') ? 'submitted_at' : 'created_at';
  const direction = sort === 'submitted_at' || sort === 'created_at' ? 'DESC' : 'ASC';
  const [rows] = await pool.query(
    `SELECT * FROM \`${entity.table}\` ${where} ORDER BY \`${sort}\` ${direction} LIMIT ? OFFSET ?`,
    [...parameters, limit, offset]
  );
  const [countRows] = await pool.execute(`SELECT COUNT(*) AS total FROM \`${entity.table}\` ${where}`, parameters);
  res.json({ items:rows, pagination:{ page, limit, total:countRows[0].total, pages:Math.ceil(countRows[0].total / limit) } });
}));

router.get('/:resource/:id', asyncHandler(async (req, res, next) => {
  const entity = getEntity(req.params.resource);
  if (!entity) return next();
  const permission = getEntityPermission(entity, 'view');
  if (!permission || !req.auth.permissions.has(permission)) throw new HttpError(403, 'You do not have permission to view this content.');
  const id = safeId(req.params.id);
  const readFilter = getEntityReadFilter(entity,req.auth);
  const clauses = ['id = ?'];
  const parameters = [id];
  if (readFilter) {
    clauses.push(`(${readFilter.where})`);
    parameters.push(...readFilter.parameters);
  }
  const [rows] = await pool.execute(
    `SELECT * FROM \`${entity.table}\` WHERE ${clauses.join(' AND ')} LIMIT 1`,
    parameters
  );
  if (!rows.length) throw new HttpError(404, 'Record not found.');
  res.json(rows[0]);
}));

router.post('/:resource', asyncHandler(async (req, res, next) => {
  const entity = getEntity(req.params.resource);
  if (!entity) return next();
  const permission = getEntityPermission(entity, 'create');
  if (!permission || !req.auth.permissions.has(permission)) throw new HttpError(403, 'You do not have permission to create this content.');
  const values = validateEntityInput(entity, req.body);
  if (values.publication_status === 'published' && !req.auth.permissions.has(`${entity.permission}.publish`)) {
    throw new HttpError(403, 'You do not have permission to publish this content.');
  }
  const columns = Object.keys(values);
  const placeholders = columns.map(() => '?').join(', ');
  const [result] = await pool.execute(
    `INSERT INTO \`${entity.table}\` (${columns.map((column) => `\`${column}\``).join(', ')}) VALUES (${placeholders})`,
    columns.map((column) => sqlValue(values[column], entity.fields.find((field) => field.name === column)))
  );
  await writeActivity({ userId:req.auth.id, action:`${entity.permission}.create`, entityType:req.params.resource, entityId:result.insertId, ip:req.ip });
  const [rows] = await pool.execute(`SELECT * FROM \`${entity.table}\` WHERE id = ? LIMIT 1`, [result.insertId]);
  res.status(201).json(rows[0]);
}));

router.patch('/:resource/:id', asyncHandler(async (req, res, next) => {
  const entity = getEntity(req.params.resource);
  if (!entity) return next();
  const action = req.params.resource === 'contact-submissions' ? 'update' : 'edit';
  const permission = getEntityPermission(entity, action);
  if (!permission || !req.auth.permissions.has(permission)) throw new HttpError(403, 'You do not have permission to update this content.');
  const id = safeId(req.params.id);
  const values = validateEntityInput(entity, req.body, { partial:true });
  if (values.publication_status === 'published' && !req.auth.permissions.has(`${entity.permission}.publish`)) {
    throw new HttpError(403, 'You do not have permission to publish this content.');
  }
  const columns = Object.keys(values);
  if (!columns.length) throw new HttpError(400, 'Provide at least one field to update.');
  const [result] = await pool.execute(
    `UPDATE \`${entity.table}\` SET ${columns.map((column) => `\`${column}\` = ?`).join(', ')} WHERE id = ?`,
    [...columns.map((column) => sqlValue(values[column], entity.fields.find((field) => field.name === column))), id]
  );
  if (!result.affectedRows) throw new HttpError(404, 'Record not found.');
  await writeActivity({ userId:req.auth.id, action:`${entity.permission}.edit`, entityType:req.params.resource, entityId:id, metadata:{ fields:columns }, ip:req.ip });
  const [rows] = await pool.execute(`SELECT * FROM \`${entity.table}\` WHERE id = ? LIMIT 1`, [id]);
  res.json(rows[0]);
}));

router.delete('/:resource/:id', asyncHandler(async (req, res, next) => {
  const entity = getEntity(req.params.resource);
  if (!entity) return next();
  const permission = getEntityPermission(entity, 'delete');
  if (!permission || !req.auth.permissions.has(permission)) throw new HttpError(403, 'You do not have permission to delete this content.');
  const id = safeId(req.params.id);
  const [result] = await pool.execute(`DELETE FROM \`${entity.table}\` WHERE id = ?`, [id]);
  if (!result.affectedRows) throw new HttpError(404, 'Record not found.');
  await writeActivity({ userId:req.auth.id, action:`${entity.permission}.delete`, entityType:req.params.resource, entityId:id, ip:req.ip });
  res.status(204).end();
}));

export default router;
