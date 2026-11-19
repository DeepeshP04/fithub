import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { pool } from '../config/db.js';
import { asyncHandler, HttpError } from '../utils/errors.js';

const router = Router();
const publicCollections = new Set(['services','facilities','memberships','gallery','events','team','testimonials','faqs','careers']);
const tableFor = {
  services:['services','is_active = 1 AND publication_status = ?','display_order'],
  facilities:['facilities','is_active = 1 AND publication_status = ?','display_order'],
  memberships:['memberships','is_active = 1 AND publication_status = ?','display_order'],
  gallery:['gallery_images','is_active = 1 AND publication_status = ?','display_order'],
  events:['events','publication_status = ?','start_date'],
  team:['team_members','is_active = 1 AND publication_status = ?','display_order'],
  testimonials:['testimonials','publication_status = ?','featured'],
  faqs:['faqs','publication_status = ?','display_order'],
  careers:['career_jobs','status = ? AND publication_status = ?','deadline'],
};

router.get('/:resource', asyncHandler(async (req, res, next) => {
  const resource = req.params.resource;
  if (resource === 'settings') {
    const [[rows],[openingHours]] = await Promise.all([
      pool.execute('SELECT business_name, logo_url, phone, email, address, maps_url, social_links, announcement_text, cta_text, seo_title, seo_description, footer_text FROM business_settings WHERE id = 1'),
      pool.execute('SELECT day_of_week AS day, TIME_FORMAT(opening_time, "%H:%i") AS opening_time, TIME_FORMAT(closing_time, "%H:%i") AS closing_time, is_closed AS closed FROM opening_hours ORDER BY FIELD(day_of_week, "Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday")'),
    ]);
    return res.json(rows[0] ? { ...rows[0], opening_hours:openingHours } : null);
  }
  if (!publicCollections.has(resource)) return next();
  const [table, condition, sort] = tableFor[resource];
  const values = resource === 'careers' ? ['open','published'] : ['published'];
  const [rows] = await pool.execute(`SELECT * FROM \`${table}\` WHERE ${condition} ORDER BY \`${sort}\` ASC LIMIT 200`, values);
  res.json({ items:rows });
}));

const contactLimiter = rateLimit({
  windowMs:60 * 60 * 1000,
  limit:5,
  standardHeaders:'draft-8',
  legacyHeaders:false,
  message:{ error:'Too many enquiry submissions. Please try again later.' },
});
const contactSchema = z.object({
  name:z.string().trim().min(2).max(140),
  email:z.string().trim().email().max(190),
  phone:z.string().trim().min(5).max(50),
  enquiry_type:z.string().trim().min(2).max(100),
  message:z.string().trim().min(5).max(5000),
}).strict();

router.post('/contact-submissions', contactLimiter, asyncHandler(async (req, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) throw new HttpError(400, 'Please check the enquiry fields and try again.');
  const value = parsed.data;
  const [result] = await pool.execute(
    'INSERT INTO contact_submissions (name, email, phone, enquiry_type, message) VALUES (?, ?, ?, ?, ?)',
    [value.name, value.email.toLowerCase(), value.phone, value.enquiry_type, value.message]
  );
  res.status(201).json({ id:result.insertId, message:'Your enquiry was received.' });
}));

export default router;
