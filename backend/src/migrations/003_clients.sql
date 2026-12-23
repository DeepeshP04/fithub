CREATE TABLE IF NOT EXISTS clients (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  client_code VARCHAR(32) NULL UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NULL,
  phone VARCHAR(50) NULL,
  assigned_staff_profile_id BIGINT UNSIGNED NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_clients_assigned_staff
    FOREIGN KEY (assigned_staff_profile_id) REFERENCES staff_profiles(id) ON DELETE RESTRICT,
  INDEX idx_clients_assigned_active (assigned_staff_profile_id, is_active),
  INDEX idx_clients_active_created (is_active, created_at)
) ENGINE=InnoDB;

INSERT IGNORE INTO permissions (name)
VALUES
  ('clients.view'),
  ('clients.create'),
  ('clients.edit'),
  ('clients.deactivate'),
  ('clients.assign');

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
  FROM roles r
  JOIN permissions p ON p.name IN (
    'clients.view','clients.create','clients.edit','clients.deactivate','clients.assign'
  )
 WHERE r.name IN ('Founder','Manager');

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
  FROM roles r
  JOIN permissions p ON p.name = 'clients.view'
 WHERE r.name IN ('Trainer','Physiotherapist');
