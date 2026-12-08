CREATE DATABASE IF NOT EXISTS ale_database CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ale_database;

CREATE TABLE IF NOT EXISTS algorithms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(80) NOT NULL,
  description TEXT NOT NULL
);

INSERT INTO algorithms (code, name, description) VALUES
('bully', 'Bully Algorithm', 'Pemilihan coordinator berdasarkan ID tertinggi di antara proses aktif.'),
('ring', 'Ring Algorithm', 'Pesan election diteruskan melalui successor aktif; ID tertinggi di antara node aktif dipilih sebagai coordinator.'),
('raft', 'Raft Leader Election', 'Pemilihan leader berdasarkan currentTerm, satu suara per server per term, dan mayoritas.')
ON DUPLICATE KEY UPDATE name=VALUES(name), description=VALUES(description);

CREATE TABLE IF NOT EXISTS simulation_history (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  algorithm VARCHAR(20) NOT NULL,
  total_nodes INT NOT NULL,
  active_nodes INT NOT NULL,
  leader_id INT NULL,
  message_count INT NOT NULL DEFAULT 0,
  duration_seconds DECIMAL(10,3) NOT NULL DEFAULT 0,
  event_log JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_simulation_created_at (created_at),
  INDEX idx_simulation_algorithm (algorithm)
);
