CREATE TABLE users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE profiles (
  user_id BIGINT UNSIGNED PRIMARY KEY,
  height_cm DECIMAL(5,2) NOT NULL,
  current_weight_kg DECIMAL(5,2) NOT NULL,
  age TINYINT UNSIGNED NOT NULL,
  sex ENUM('male','female','other') NOT NULL,
  activity_level ENUM('sedentary','light','moderate','very_active') NOT NULL,
  activity_factor DECIMAL(4,3) NOT NULL,
  bmr DECIMAL(8,2) NOT NULL,
  tdee DECIMAL(8,2) NOT NULL,
  onboarding_completed TINYINT(1) NOT NULL DEFAULT 0,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_profiles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE weight_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  log_date DATE NOT NULL,
  weight_kg DECIMAL(5,2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_weight_user_date (user_id, log_date),
  KEY idx_weight_user_date (user_id, log_date),
  CONSTRAINT fk_weight_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE goals (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  goal_type ENUM('lose_fat','maintain','build_muscle') NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  target_delta_min INT NOT NULL,
  target_delta_max INT NOT NULL,
  status ENUM('active','paused','completed','cancelled') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_goals_user_status (user_id, status),
  CONSTRAINT fk_goals_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE pets (
  id TINYINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  species ENUM('salamander','frog','frilled_lizard') NOT NULL UNIQUE,
  display_name VARCHAR(50) NOT NULL,
  image_url VARCHAR(500) NULL,
  base_stage ENUM('lean','standard','fit','chubby') NOT NULL DEFAULT 'standard'
);

CREATE TABLE user_pets (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL UNIQUE,
  pet_id TINYINT UNSIGNED NOT NULL,
  adopted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  current_stage ENUM('lean','standard','fit','chubby') NOT NULL DEFAULT 'standard',
  health_score SMALLINT NOT NULL DEFAULT 50,
  mood_score SMALLINT NOT NULL DEFAULT 50,
  KEY idx_user_pets_pet (pet_id),
  CONSTRAINT fk_user_pets_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_user_pets_pet FOREIGN KEY (pet_id) REFERENCES pets(id)
);

CREATE TABLE daily_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  log_date DATE NOT NULL,
  intake_kcal INT NOT NULL DEFAULT 0,
  exercise_minutes SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  burned_kcal INT NOT NULL DEFAULT 0,
  exercise_tags_json JSON NULL,
  note VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_daily_user_date (user_id, log_date),
  KEY idx_daily_user_date (user_id, log_date),
  CONSTRAINT fk_daily_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE pet_daily_states (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  log_date DATE NOT NULL,
  delta_kcal INT NOT NULL,
  trend_score_7d DECIMAL(8,2) NOT NULL,
  stage ENUM('lean','standard','fit','chubby') NOT NULL,
  mood ENUM('low','normal','good','great') NOT NULL DEFAULT 'normal',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_pet_state_user_date (user_id, log_date),
  KEY idx_pet_state_user_date (user_id, log_date),
  CONSTRAINT fk_pet_state_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
