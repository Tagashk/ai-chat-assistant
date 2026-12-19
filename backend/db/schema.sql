-- Run this once to create the database table the app needs.
-- Each browser gets its own random session_id, so visitors only see their own chats.

CREATE TABLE IF NOT EXISTS conversations (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  session_id CHAR(36) NOT NULL,
  role ENUM('user', 'assistant') NOT NULL,
  content TEXT NOT NULL,
  token_count INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_session (session_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Upgrading an older database that has the table without session_id? Run:
-- ALTER TABLE conversations ADD COLUMN session_id CHAR(36) NULL AFTER id, ADD INDEX idx_session (session_id, id);
