import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../config/db.js';
import { requirePermission } from '../middleware/authenticate.js';
import { asyncHandler, HttpError } from '../utils/errors.js';
import { writeActivity } from '../utils/activity-log.js';

const router = Router();
const hours = z.array(z.object({
  day:z.enum(['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']),
  opening_time:z.string().regex(/^\d{2}:\d{2}$/).nullable(),
  closing_time:z.string().regex(/^\d{2}:\d{2}$/).nullable(),
  closed:z.boolean(),
}).strict()).length(7).superRefine((value, context) => {
  const days=value.map((item)=>item.day);
  if(new Set(days).size!==days.length)context.addIssue({code:'custom',message:'Each weekday must appear once.'});
  value.forEach((item,index)=>{
    if(!item.closed&&(!item.opening_time||!item.closing_time))context.addIssue({code:'custom',path:[index],message:'Open days need opening and closing times.'});
  });
});
const schema = z.object({
  business_name:z.string().trim().min(1).max(140).optional(),
  logo_url:z.string().trim().max(500).optional().nullable(),
  phone:z.string().trim().max(50).optional().nullable(),
  email:z.string().trim().email().max(190).optional().nullable(),
  address:z.string().trim().max(300).optional().nullable(),
  maps_url:z.string().trim().url().max(500).optional().nullable(),
  opening_hours:hours.optional(),
  social_links:z.record(z.string(), z.string().max(500)).optional(),
  announcement_text:z.string().trim().max(300).optional().nullable(),
  cta_text:z.string().trim().max(100).optional().nullable(),
  seo_title:z.string().trim().max(180).optional().nullable(),
  seo_description:z.string().trim().max(320).optional().nullable(),
  footer_text:z.string().trim().max(500).optional().nullable(),
}).strict();

router.get('/', requirePermission('settings.view'), asyncHandler(async (req, res) => {
  const [[rows],[openingHours]] = await Promise.all([
    pool.execute('SELECT * FROM business_settings WHERE id = 1 LIMIT 1'),
    pool.execute('SELECT day_of_week AS day, TIME_FORMAT(opening_time, "%H:%i") AS opening_time, TIME_FORMAT(closing_time, "%H:%i") AS closing_time, is_closed AS closed FROM opening_hours ORDER BY FIELD(day_of_week, "Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday")'),
  ]);
  res.json(rows ? { ...rows, opening_hours:openingHours } : null);
}));

router.put('/', requirePermission('settings.edit'), asyncHandler(async (req, res) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) throw new HttpError(400, 'One or more settings are invalid.');
  const values = parsed.data;
  const columns = Object.keys(values).filter((column)=>column!=='opening_hours');
  if (!columns.length && !values.opening_hours) throw new HttpError(400, 'Provide at least one setting to update.');
  const jsonFields = new Set(['social_links']);
  const parameters = columns.map((column) => jsonFields.has(column) ? JSON.stringify(values[column]) : values[column]);
  const connection=await pool.getConnection();
  try{
    await connection.beginTransaction();
    if(columns.length)await connection.execute(
      `UPDATE business_settings SET ${columns.map((column) => `\`${column}\` = ?`).join(', ')} WHERE id = 1`,
      parameters
    );
    if(values.opening_hours){
      await connection.execute('DELETE FROM opening_hours');
      for(const item of values.opening_hours){
        await connection.execute(
          'INSERT INTO opening_hours (day_of_week, opening_time, closing_time, is_closed) VALUES (?, ?, ?, ?)',
          [item.day,item.closed?null:item.opening_time,item.closed?null:item.closing_time,item.closed?1:0]
        );
      }
    }
    await connection.commit();
  }catch(error){await connection.rollback();throw error}
  finally{connection.release()}
  await writeActivity({ userId:req.auth.id, action:'settings.updated', entityType:'business_settings', entityId:1, metadata:{ fields:columns }, ip:req.ip });
  const [[rows],[openingHours]] = await Promise.all([
    pool.execute('SELECT * FROM business_settings WHERE id = 1 LIMIT 1'),
    pool.execute('SELECT day_of_week AS day, TIME_FORMAT(opening_time, "%H:%i") AS opening_time, TIME_FORMAT(closing_time, "%H:%i") AS closing_time, is_closed AS closed FROM opening_hours ORDER BY FIELD(day_of_week, "Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday")'),
  ]);
  res.json({ ...rows[0], opening_hours:openingHours });
}));

export default router;
