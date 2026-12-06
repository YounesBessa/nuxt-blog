-- nuxt-blog schema (MySQL 8+ / MariaDB 10.6+). Applied by `npm run migrate`, which also
-- upgrades databases created with the 2023 schema (see scripts/migrate.js).

CREATE TABLE IF NOT EXISTS `user` (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    display_name VARCHAR(60) NULL,
    -- bcrypt hash, never the plain-text password
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'author', -- 'author' or 'admin'
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS article (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    -- free-text author name of articles created before accounts existed
    author VARCHAR(255) NULL,
    content TEXT,
    date DATE,
    user_id INT NULL,
    CONSTRAINT fk_article_user FOREIGN KEY (user_id) REFERENCES `user` (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
