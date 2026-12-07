-- 个人站后端数据库结构（MySQL 版，幂等，可反复执行）

CREATE TABLE IF NOT EXISTS article (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  summary VARCHAR(500) DEFAULT '',
  content TEXT,
  tag VARCHAR(50) DEFAULT '随笔',
  publish_date DATE,
  read_time INT DEFAULT 1,
  status VARCHAR(16) NOT NULL DEFAULT 'published',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  KEY idx_article_status_date (status, publish_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS project (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description VARCHAR(500) DEFAULT '',
  link VARCHAR(500) DEFAULT '',
  image TEXT,
  tech JSON,
  highlights JSON,
  sort_order INT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS profile (
  id SMALLINT PRIMARY KEY,
  name VARCHAR(50) DEFAULT '',
  major_class VARCHAR(100) DEFAULT '',
  direction VARCHAR(150) DEFAULT '',
  intro TEXT,
  motto VARCHAR(200) DEFAULT '',
  email VARCHAR(100) DEFAULT '',
  github VARCHAR(200) DEFAULT '',
  avatar_url TEXT,
  photo_url TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS skill (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  type VARCHAR(16) NOT NULL DEFAULT 'tech',
  text VARCHAR(100) NOT NULL,
  detail VARCHAR(1000) DEFAULT '',
  sort_order INT DEFAULT 0,
  KEY idx_skill_type_sort (type, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admin_user (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
