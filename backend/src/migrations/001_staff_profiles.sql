CREATE TABLE IF NOT EXISTS staff_profiles (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  admin_user_id CHAR(36) NOT NULL UNIQUE,
  staff_code VARCHAR(32) NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_staff_profiles_admin_user
    FOREIGN KEY (admin_user_id) REFERENCES admin_users(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

INSERT IGNORE INTO staff_profiles (admin_user_id)
SELECT u.id
  FROM admin_users u
  JOIN roles r ON r.id = u.role_id
 WHERE r.name IN ('Manager','Trainer','Physiotherapist');

UPDATE staff_profiles p
  JOIN admin_users u ON u.id = p.admin_user_id
  JOIN roles r ON r.id = u.role_id
   SET p.staff_code = CONCAT(
     CASE r.name
       WHEN 'Manager' THEN 'MGR'
       WHEN 'Trainer' THEN 'TRN'
       WHEN 'Physiotherapist' THEN 'PHY'
     END,
     '-',
     LPAD(p.id, 6, '0')
   )
 WHERE p.staff_code IS NULL
   AND r.name IN ('Manager','Trainer','Physiotherapist');
