export const PERMISSIONS = [
  'dashboard.view',
  'services.view','services.create','services.edit','services.delete','services.publish',
  'facilities.view','facilities.create','facilities.edit','facilities.delete',
  'gallery.view','gallery.upload','gallery.edit','gallery.delete',
  'memberships.view','memberships.create','memberships.edit','memberships.delete',
  'events.view','events.create','events.edit','events.delete','events.publish',
  'team.view','team.create','team.edit','team.delete',
  'testimonials.view','testimonials.create','testimonials.edit','testimonials.delete',
  'faqs.view','faqs.create','faqs.edit','faqs.delete',
  'careers.view','careers.create','careers.edit','careers.delete',
  'enquiries.view','enquiries.update','enquiries.delete',
  'staff.view','staff.create','staff.edit','staff.deactivate',
  'clients.view','clients.create','clients.edit','clients.deactivate','clients.assign',
  'assessments.view','assessments.create',
  'exercises.view','exercises.create','exercises.edit','exercises.publish',
  'settings.view','settings.edit',
  'users.view','users.create','users.edit','users.delete','users.permissions',
  'logs.view',
];

export const STAFF_ROLES = ['Manager','Trainer','Physiotherapist'];
export const STAFF_ID_PREFIXES = {
  Manager:'MGR',
  Trainer:'TRN',
  Physiotherapist:'PHY',
};

export const MANAGER_DEFAULT_PERMISSIONS = PERMISSIONS.filter((permission) =>
  !permission.startsWith('users.') &&
  !permission.startsWith('logs.') &&
  permission !== 'settings.edit'
);
