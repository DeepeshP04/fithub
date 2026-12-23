CREATE TABLE IF NOT EXISTS client_assessments (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  client_id BIGINT UNSIGNED NOT NULL,
  assessment_type ENUM('trainer','physiotherapy') NOT NULL,
  assessment_date DATE NOT NULL,
  assessment_data JSON NOT NULL,
  created_by CHAR(36) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_client_assessments_client
    FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
  CONSTRAINT fk_client_assessments_creator
    FOREIGN KEY (created_by) REFERENCES admin_users(id) ON DELETE SET NULL,
  INDEX idx_client_assessments_history (client_id, assessment_date, id),
  INDEX idx_client_assessments_type_date (assessment_type, assessment_date)
) ENGINE=InnoDB;

INSERT IGNORE INTO permissions (name)
VALUES ('assessments.view'), ('assessments.create');

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
  FROM roles r
  JOIN permissions p ON p.name IN ('assessments.view','assessments.create')
 WHERE r.name IN ('Founder','Manager','Trainer','Physiotherapist');
