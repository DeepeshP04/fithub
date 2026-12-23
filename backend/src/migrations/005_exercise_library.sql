CREATE TABLE IF NOT EXISTS exercise_library (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  slug VARCHAR(180) NOT NULL UNIQUE,
  body_part VARCHAR(100) NOT NULL,
  movement_pattern VARCHAR(100) NOT NULL,
  training_objective VARCHAR(100) NOT NULL,
  instructions TEXT NOT NULL,
  image_url VARCHAR(500) NULL,
  demo_video_url VARCHAR(500) NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  publication_status ENUM('draft','published') NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_exercises_visibility_order (is_active, publication_status, display_order),
  INDEX idx_exercises_body_part (body_part),
  INDEX idx_exercises_movement_pattern (movement_pattern),
  INDEX idx_exercises_objective (training_objective)
) ENGINE=InnoDB;

INSERT IGNORE INTO permissions (name)
VALUES
  ('exercises.view'),
  ('exercises.create'),
  ('exercises.edit'),
  ('exercises.publish');

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
  FROM roles r
  JOIN permissions p ON p.name IN (
    'exercises.view','exercises.create','exercises.edit','exercises.publish'
  )
 WHERE r.name IN ('Founder','Manager');

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
  FROM roles r
  JOIN permissions p ON p.name = 'exercises.view'
 WHERE r.name IN ('Trainer','Physiotherapist');
