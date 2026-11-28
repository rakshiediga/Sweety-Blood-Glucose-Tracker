-- Drop tables if they exist (for clean re-runs)
DROP TABLE IF EXISTS readings;
DROP TABLE IF EXISTS users;

-- Users table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Readings table
CREATE TABLE readings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  time_slot VARCHAR(50) NOT NULL,
  glucose_value INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT readings_time_slot_check CHECK (
    time_slot IN ('morning_fasting', 'after_breakfast', 'after_lunch', 'after_dinner')
  ),
  CONSTRAINT readings_glucose_range CHECK (
    glucose_value >= 40 AND glucose_value <= 600
  ),
  CONSTRAINT unique_slot_per_day UNIQUE (user_id, date, time_slot)
);

CREATE INDEX idx_readings_user_date ON readings(user_id, date);
