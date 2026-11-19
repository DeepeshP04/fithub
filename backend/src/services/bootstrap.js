import { pool } from '../config/db.js';
import { PERMISSIONS, MANAGER_DEFAULT_PERMISSIONS } from '../config/permissions.js';

export async function seedSystemData(connection = pool) {
  await connection.execute(
    "INSERT IGNORE INTO roles (name, description) VALUES ('Founder','Full access to FITHUB administration'), ('Manager','Operational content management access')"
  );
  for (const permission of PERMISSIONS) {
    await connection.execute('INSERT IGNORE INTO permissions (name) VALUES (?)', [permission]);
  }
  const [roles] = await connection.execute('SELECT id, name FROM roles WHERE name IN (?, ?)', ['Founder','Manager']);
  const roleIds = Object.fromEntries(roles.map((role) => [role.name, role.id]));
  const [permissionRows] = await connection.execute('SELECT id, name FROM permissions');
  const permissionIds = Object.fromEntries(permissionRows.map((item) => [item.name, item.id]));

  for (const permission of PERMISSIONS) {
    await connection.execute(
      'INSERT IGNORE INTO role_permissions (role_id, permission_id) VALUES (?, ?)',
      [roleIds.Founder, permissionIds[permission]]
    );
  }
  for (const permission of MANAGER_DEFAULT_PERMISSIONS) {
    await connection.execute(
      'INSERT IGNORE INTO role_permissions (role_id, permission_id) VALUES (?, ?)',
      [roleIds.Manager, permissionIds[permission]]
    );
  }

  const categories = [
    ['Gym floor','gym-floor'],['Cardio','cardio'],['Strength equipment','strength-equipment'],
    ['Sports courts','sports-courts'],['Group studios','group-studios'],['Functional training','functional-training'],
    ['Recreation','recreation'],['Locker rooms','locker-rooms'],['Lounge','lounge'],['Other amenities','other-amenities'],
  ];
  for (const [name, slug] of categories) {
    await connection.execute('INSERT IGNORE INTO facility_categories (name, slug) VALUES (?, ?)', [name, slug]);
  }
  await connection.execute(
    `INSERT IGNORE INTO business_settings
       (id, business_name, phone, email, address, announcement_text, cta_text, seo_title)
     VALUES (1, 'FITHUB', '+91 98765 43210', 'hello@fithubdemo.com', 'Agra, India', 'MEMBERSHIP OPEN · COME TRY US', 'JOIN FITHUB', 'FITHUB — Move. Play. Belong.')`
  );
  for (const day of ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']) {
    await connection.execute(
      'INSERT IGNORE INTO opening_hours (day_of_week, opening_time, closing_time, is_closed) VALUES (?, ?, ?, 0)',
      [day,'06:00:00','22:00:00']
    );
  }
}
