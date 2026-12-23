import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../config/db.js';
import { requirePermission } from '../middleware/authenticate.js';
import { asyncHandler, HttpError } from '../utils/errors.js';
import { writeActivity } from '../utils/activity-log.js';
import { getAssessmentScope, getClientScope } from '../services/client-access.js';

const router = Router({ mergeParams:true });
const validDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year,month,day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year,month - 1,day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
};
const dateField = z.string().refine(validDate,'Enter a valid date in YYYY-MM-DD format.');
const textField = (max = 5000) => z.string().trim().min(1).max(max);
const optionalTextField = z.string().trim().max(5000).nullable().optional();

const trainerData = z.object({
  training_goal:textField(2000),
  fitness_assessment:textField(),
  movement_assessment:textField(),
  training_plan:textField(),
  progress_notes:optionalTextField,
  review_date:dateField.nullable().optional(),
}).strict();

const physiotherapyData = z.object({
  client_history:textField(),
  presenting_complaints:textField(),
  clinical_findings:textField(),
  treatment_plan:textField(),
  progress_notes:optionalTextField,
  review_date:dateField.nullable().optional(),
}).strict();

const assessmentDate = z.object({ assessment_date:dateField }).strict();
const safeId = (value) => {
  const id = Number(value);
  if (!/^\d+$/.test(String(value)) || !Number.isSafeInteger(id) || id < 1) {
    throw new HttpError(400,'Invalid client ID.');
  }
  return id;
};

async function findClient(clientId, actor, connection = pool, lock = false) {
  const scope = getClientScope(actor);
  const [rows] = await connection.execute(
    `SELECT c.id, c.is_active
       FROM clients c
      WHERE c.id = ? AND ${scope.clause}
      LIMIT 1${lock ? ' FOR UPDATE' : ''}`,
    [clientId,...scope.parameters]
  );
  return rows[0] || null;
}

router.get('/', requirePermission('assessments.view'), asyncHandler(async (req, res) => {
  const clientId = safeId(req.params.clientId);
  const client = await findClient(clientId,req.auth);
  if (!client) throw new HttpError(404,'Client record not found.');

  const requestedPage = Number.parseInt(req.query.page,10);
  const requestedLimit = Number.parseInt(req.query.limit,10);
  const limit = Number.isSafeInteger(requestedLimit) ? Math.min(100,Math.max(1,requestedLimit)) : 20;
  const maxPage = Math.floor(Number.MAX_SAFE_INTEGER / limit);
  const page = Number.isSafeInteger(requestedPage) ? Math.min(maxPage,Math.max(1,requestedPage)) : 1;
  const offset = (page - 1) * limit;
  const scope = getAssessmentScope(req.auth);
  const conditions = [`a.client_id = ?`,scope.clause];
  const values = [clientId,...scope.parameters];
  const [items] = await pool.execute(
    `SELECT a.id, a.assessment_type, a.assessment_date, a.assessment_data, a.created_at,
            u.full_name AS created_by_name
       FROM client_assessments a
       JOIN clients c ON c.id = a.client_id
       LEFT JOIN admin_users u ON u.id = a.created_by
      WHERE ${conditions.join(' AND ')}
      ORDER BY a.assessment_date DESC, a.id DESC
      LIMIT ? OFFSET ?`,
    [...values,limit,offset]
  );
  const [[{ total }]] = await pool.execute(
    `SELECT COUNT(*) AS total
       FROM client_assessments a
       JOIN clients c ON c.id = a.client_id
      WHERE ${conditions.join(' AND ')}`,
    values
  );
  res.json({ items, pagination:{page,limit,total:Number(total),pages:Math.ceil(total / limit)} });
}));

router.post('/', requirePermission('assessments.create'), asyncHandler(async (req, res) => {
  const type = req.body?.assessment_type;
  if (!['trainer','physiotherapy'].includes(type)) {
    throw new HttpError(400,'Select a valid assessment type.');
  }
  if (req.auth.role === 'Trainer' && type !== 'trainer') {
    throw new HttpError(403,'Trainers can create Trainer assessments only.');
  }
  if (req.auth.role === 'Physiotherapist' && type !== 'physiotherapy') {
    throw new HttpError(403,'Physiotherapists can create Physiotherapy assessments only.');
  }
  if (!['Founder','Manager','Trainer','Physiotherapist'].includes(req.auth.role)) {
    throw new HttpError(403,'Your role cannot create assessment records.');
  }
  const schema = z.object({
    assessment_type:z.literal(type),
    ...assessmentDate.shape,
    assessment_data:type === 'trainer' ? trainerData : physiotherapyData,
  }).strict();
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) throw new HttpError(400,'Complete the required fields for this assessment.');

  const clientId = safeId(req.params.clientId);
  const connection = await pool.getConnection();
  let assessmentId;
  let transactionStarted = false;
  try {
    await connection.beginTransaction();
    transactionStarted = true;
    const client = await findClient(clientId,req.auth,connection,true);
    if (!client) throw new HttpError(404,'Client record not found.');
    if (!client.is_active) throw new HttpError(409,'Assessments cannot be added to an inactive client.');
    const [result] = await connection.execute(
      `INSERT INTO client_assessments
         (client_id, assessment_type, assessment_date, assessment_data, created_by)
       VALUES (?, ?, ?, ?, ?)`,
      [clientId,type,parsed.data.assessment_date,JSON.stringify(parsed.data.assessment_data),req.auth.id]
    );
    assessmentId = result.insertId;
    await connection.commit();
    transactionStarted = false;
  } catch (error) {
    if (transactionStarted) await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  await writeActivity({
    userId:req.auth.id,
    action:'assessments.create',
    entityType:'client_assessment',
    entityId:assessmentId,
    metadata:{client_id:clientId,assessment_type:type,assessment_date:parsed.data.assessment_date},
    ip:req.ip,
  });
  res.status(201).json({id:assessmentId,created:true});
}));

export default router;
