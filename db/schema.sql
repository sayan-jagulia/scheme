-- SchemeSeeker database schema (TiDB / MySQL 8 compatible)
-- Run through scripts/db-setup.js so the database name is read from .env.

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS scheme_categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(80) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  name_hi VARCHAR(160) DEFAULT NULL,
  name_bn VARCHAR(160) DEFAULT NULL,
  icon VARCHAR(80) NOT NULL DEFAULT 'bi-grid',
  description VARCHAR(255) DEFAULT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS schemes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(190) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  name_hi VARCHAR(255) DEFAULT NULL,
  name_bn VARCHAR(255) DEFAULT NULL,
  short_name VARCHAR(120) DEFAULT NULL,
  description TEXT NOT NULL,
  description_hi TEXT DEFAULT NULL,
  description_bn TEXT DEFAULT NULL,
  department VARCHAR(255) NOT NULL,
  department_hi VARCHAR(255) DEFAULT NULL,
  department_bn VARCHAR(255) DEFAULT NULL,
  category_id INT NOT NULL,
  scope ENUM('central','state') NOT NULL,
  state VARCHAR(80) NOT NULL DEFAULT 'all',
  beneficiary_types JSON DEFAULT NULL,
  tags JSON DEFAULT NULL,
  eligibility_summary TEXT DEFAULT NULL,
  eligibility_details TEXT DEFAULT NULL,
  benefits_summary VARCHAR(600) DEFAULT NULL,
  benefit_details TEXT DEFAULT NULL,
  min_age INT NOT NULL DEFAULT 0,
  max_age INT NOT NULL DEFAULT 120,
  gender ENUM('all','male','female','other') NOT NULL DEFAULT 'all',
  max_income DECIMAL(12,2) DEFAULT NULL,
  occupation VARCHAR(100) NOT NULL DEFAULT 'all',
  education_level VARCHAR(50) NOT NULL DEFAULT 'all',
  caste_category VARCHAR(50) NOT NULL DEFAULT 'all',
  area ENUM('all','rural','urban') NOT NULL DEFAULT 'all',
  disability_required TINYINT(1) NOT NULL DEFAULT 0,
  beneficiary_status JSON DEFAULT NULL,
  eligibility_rules JSON DEFAULT NULL,
  documents_required JSON DEFAULT NULL,
  application_mode VARCHAR(120) DEFAULT NULL,
  application_process TEXT DEFAULT NULL,
  online_process TEXT DEFAULT NULL,
  offline_process TEXT DEFAULT NULL,
  selection_process TEXT DEFAULT NULL,
  application_url VARCHAR(500) DEFAULT NULL,
  source_url VARCHAR(500) NOT NULL,
  source_type ENUM('official_portal','government_order','pib','state_portal','department_portal') NOT NULL DEFAULT 'official_portal',
  deadline VARCHAR(160) DEFAULT NULL,
  benefit_frequency VARCHAR(100) DEFAULT 'As notified',
  benefit_duration VARCHAR(140) DEFAULT 'As per scheme guidelines',
  launched_on DATE DEFAULT NULL,
  scheme_status ENUM('active','closed','announced','replaced','suspended','discontinued') NOT NULL DEFAULT 'active',
  status_notes TEXT DEFAULT NULL,
  faqs JSON DEFAULT NULL,
  verification_status ENUM('verified','partially_verified','unverified','stale') NOT NULL DEFAULT 'unverified',
  verification_notes TEXT DEFAULT NULL,
  last_verified_at DATETIME DEFAULT NULL,
  next_review_at DATE DEFAULT NULL,
  data_version INT NOT NULL DEFAULT 1,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_by INT DEFAULT NULL,
  updated_by INT DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_schemes_category FOREIGN KEY (category_id) REFERENCES scheme_categories(id),
  INDEX idx_schemes_scope_state (scope, state),
  INDEX idx_schemes_category (category_id),
  INDEX idx_schemes_status (scheme_status),
  INDEX idx_schemes_verification (verification_status),
  INDEX idx_schemes_updated (updated_at),
  INDEX idx_schemes_review (next_review_at),
  INDEX idx_schemes_featured (is_featured)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  age INT DEFAULT NULL,
  gender ENUM('male','female','other') DEFAULT NULL,
  annual_income DECIMAL(12,2) DEFAULT NULL,
  occupation VARCHAR(100) DEFAULT NULL,
  education_level VARCHAR(50) DEFAULT NULL,
  caste_category VARCHAR(50) DEFAULT NULL,
  district VARCHAR(100) DEFAULT NULL,
  state VARCHAR(80) NOT NULL DEFAULT 'west bengal',
  area ENUM('rural','urban') DEFAULT NULL,
  disability TINYINT(1) DEFAULT NULL,
  beneficiary_status VARCHAR(50) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('super_admin','admin','reviewer') NOT NULL DEFAULT 'admin',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  last_login_at DATETIME DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS saved_schemes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  scheme_id INT NOT NULL,
  saved_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_saved_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_saved_scheme FOREIGN KEY (scheme_id) REFERENCES schemes(id) ON DELETE CASCADE,
  UNIQUE KEY unique_save (user_id, scheme_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS scheme_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  scheme_id INT DEFAULT NULL,
  admin_id INT DEFAULT NULL,
  action VARCHAR(40) NOT NULL,
  changed_fields JSON DEFAULT NULL,
  previous_values JSON DEFAULT NULL,
  new_values JSON DEFAULT NULL,
  note TEXT DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_history_scheme FOREIGN KEY (scheme_id) REFERENCES schemes(id) ON DELETE SET NULL,
  CONSTRAINT fk_history_admin FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE SET NULL,
  INDEX idx_history_scheme (scheme_id, created_at),
  INDEX idx_history_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS verification_checks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  scheme_id INT NOT NULL,
  source_url VARCHAR(500) NOT NULL,
  checked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  http_status INT DEFAULT NULL,
  content_hash VARCHAR(64) DEFAULT NULL,
  result ENUM('unchanged','changed','unreachable','manual') NOT NULL DEFAULT 'manual',
  notes TEXT DEFAULT NULL,
  checked_by INT DEFAULT NULL,
  next_review_at DATE DEFAULT NULL,
  CONSTRAINT fk_check_scheme FOREIGN KEY (scheme_id) REFERENCES schemes(id) ON DELETE CASCADE,
  CONSTRAINT fk_check_admin FOREIGN KEY (checked_by) REFERENCES admins(id) ON DELETE SET NULL,
  INDEX idx_check_scheme (scheme_id, checked_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS scheme_documents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  scheme_id INT NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(120) NOT NULL,
  file_size INT NOT NULL,
  file_data LONGBLOB NOT NULL,
  sha256 CHAR(64) NOT NULL,
  uploaded_by INT DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_document_scheme FOREIGN KEY (scheme_id) REFERENCES schemes(id) ON DELETE CASCADE,
  CONSTRAINT fk_document_admin FOREIGN KEY (uploaded_by) REFERENCES admins(id) ON DELETE SET NULL,
  INDEX idx_document_scheme (scheme_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS pending_updates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  scheme_id INT DEFAULT NULL,
  scheme_name VARCHAR(200) DEFAULT NULL,
  change_type VARCHAR(50) DEFAULT NULL,
  old_data TEXT DEFAULT NULL,
  new_data TEXT DEFAULT NULL,
  status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  reviewed_by INT DEFAULT NULL,
  reviewed_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pending_scheme FOREIGN KEY (scheme_id) REFERENCES schemes(id) ON DELETE SET NULL,
  CONSTRAINT fk_pending_admin FOREIGN KEY (reviewed_by) REFERENCES admins(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
