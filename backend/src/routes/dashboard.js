import { Router } from 'express';
import { pool } from '../config/db.js';
import { requirePermission } from '../middleware/authenticate.js';
import { asyncHandler } from '../utils/errors.js';

const router = Router();
const count = async (table, where = '') => {
  const [rows] = await pool.query(`SELECT COUNT(*) AS total FROM \`${table}\` ${where}`);
  return Number(rows[0].total);
};

router.get('/', requirePermission('dashboard.view'), asyncHandler(async (req, res) => {
  const [
    services, facilities, gallery, memberships, events, enquiries, jobs,
    [recentActivity], [recentEnquiries], [upcomingEvents],
  ] = await Promise.all([
    count('services'),
    count('facilities'),
    count('gallery_images'),
    count('memberships',"WHERE is_active = 1"),
    count('events',"WHERE publication_status = 'published' AND start_date >= UTC_DATE()"),
    count('contact_submissions',"WHERE status = 'new'"),
    count('career_jobs',"WHERE status = 'open'"),
    pool.execute(
      `SELECT l.id, l.action, l.entity_type, l.entity_id, l.created_at, u.full_name AS actor
         FROM activity_logs l LEFT JOIN admin_users u ON u.id = l.admin_user_id
        ORDER BY l.created_at DESC LIMIT 8`
    ),
    pool.execute('SELECT id, name, email, enquiry_type, status, submitted_at FROM contact_submissions ORDER BY submitted_at DESC LIMIT 6'),
    pool.execute("SELECT id, title, start_date, category FROM events WHERE publication_status = 'published' AND start_date >= UTC_DATE() ORDER BY start_date ASC LIMIT 6"),
  ]);
  res.json({
    metrics:{ services, facilities, galleryImages:gallery, activeMemberships:memberships, upcomingEvents:events, pendingEnquiries:enquiries, openJobs:jobs },
    recentActivity,
    recentEnquiries,
    upcomingEvents,
  });
}));

export default router;
