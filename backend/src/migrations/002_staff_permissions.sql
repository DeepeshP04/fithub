INSERT IGNORE INTO roles (name, description)
VALUES
  ('Trainer','Staff account for trainer workflows'),
  ('Physiotherapist','Staff account for physiotherapy workflows');

INSERT IGNORE INTO permissions (name)
VALUES ('staff.view'), ('staff.create'), ('staff.edit'), ('staff.deactivate');

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
  FROM roles r
  JOIN permissions p ON p.name IN ('staff.view','staff.create','staff.edit','staff.deactivate')
 WHERE r.name IN ('Founder','Manager');
