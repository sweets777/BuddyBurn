-- CreateTable
CREATE TABLE `users` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(255) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `users_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `profiles` (
    `user_id` BIGINT UNSIGNED NOT NULL,
    `height_cm` DECIMAL(5, 2) NOT NULL,
    `current_weight_kg` DECIMAL(5, 2) NOT NULL,
    `age` TINYINT UNSIGNED NOT NULL,
    `sex` ENUM('male', 'female', 'other') NOT NULL,
    `activity_level` ENUM('sedentary', 'light', 'moderate', 'very_active') NOT NULL,
    `activity_factor` DECIMAL(4, 3) NOT NULL,
    `bmr` DECIMAL(8, 2) NOT NULL,
    `tdee` DECIMAL(8, 2) NOT NULL,
    `onboarding_completed` BOOLEAN NOT NULL DEFAULT false,
    `updated_at` TIMESTAMP(0) NOT NULL,

    PRIMARY KEY (`user_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `weight_logs` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `log_date` DATE NOT NULL,
    `weight_kg` DECIMAL(5, 2) NOT NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `idx_weight_user_date`(`user_id`, `log_date`),
    UNIQUE INDEX `uq_weight_user_date`(`user_id`, `log_date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `goals` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `goal_type` ENUM('lose_fat', 'maintain', 'build_muscle') NOT NULL,
    `start_date` DATE NOT NULL,
    `end_date` DATE NOT NULL,
    `target_delta_min` INTEGER NOT NULL,
    `target_delta_max` INTEGER NOT NULL,
    `status` ENUM('active', 'paused', 'completed', 'cancelled') NOT NULL DEFAULT 'active',
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `idx_goals_user_status`(`user_id`, `status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pets` (
    `id` TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `species` ENUM('salamander', 'frog', 'frilled_lizard') NOT NULL,
    `display_name` VARCHAR(50) NOT NULL,
    `image_url` VARCHAR(500) NULL,
    `base_stage` ENUM('lean', 'standard', 'fit', 'chubby') NOT NULL DEFAULT 'standard',

    UNIQUE INDEX `pets_species_key`(`species`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_pets` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `pet_id` TINYINT UNSIGNED NOT NULL,
    `adopted_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `current_stage` ENUM('lean', 'standard', 'fit', 'chubby') NOT NULL DEFAULT 'standard',
    `health_score` SMALLINT NOT NULL DEFAULT 50,
    `mood_score` SMALLINT NOT NULL DEFAULT 50,

    UNIQUE INDEX `user_pets_user_id_key`(`user_id`),
    INDEX `idx_user_pets_pet`(`pet_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `daily_logs` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `log_date` DATE NOT NULL,
    `intake_kcal` INTEGER NOT NULL DEFAULT 0,
    `exercise_minutes` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    `burned_kcal` INTEGER NOT NULL DEFAULT 0,
    `exercise_tags_json` JSON NULL,
    `note` VARCHAR(500) NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NOT NULL,

    INDEX `idx_daily_user_date`(`user_id`, `log_date`),
    UNIQUE INDEX `uq_daily_user_date`(`user_id`, `log_date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pet_daily_states` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `log_date` DATE NOT NULL,
    `delta_kcal` INTEGER NOT NULL,
    `trend_score_7d` DECIMAL(8, 2) NOT NULL,
    `stage` ENUM('lean', 'standard', 'fit', 'chubby') NOT NULL,
    `mood` ENUM('low', 'normal', 'good', 'great') NOT NULL DEFAULT 'normal',
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `idx_pet_state_user_date`(`user_id`, `log_date`),
    UNIQUE INDEX `uq_pet_state_user_date`(`user_id`, `log_date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `profiles` ADD CONSTRAINT `profiles_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `weight_logs` ADD CONSTRAINT `weight_logs_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `goals` ADD CONSTRAINT `goals_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_pets` ADD CONSTRAINT `user_pets_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_pets` ADD CONSTRAINT `user_pets_pet_id_fkey` FOREIGN KEY (`pet_id`) REFERENCES `pets`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `daily_logs` ADD CONSTRAINT `daily_logs_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `pet_daily_states` ADD CONSTRAINT `pet_daily_states_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
