-- CreateTable
CREATE TABLE `users` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(255) NOT NULL,
    `username` VARCHAR(100) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(20) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_email_key`(`email`),
    UNIQUE INDEX `users_username_key`(`username`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sites` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `domain` VARCHAR(255) NOT NULL,
    `api_key` VARCHAR(64) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `sites_api_key_key`(`api_key`),
    INDEX `sites_user_id_domain_idx`(`user_id`, `domain`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `events` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `site_id` INTEGER NOT NULL,
    `visitor_id` VARCHAR(36) NOT NULL,
    `session_id` VARCHAR(36) NULL,
    `event_type` ENUM('pageview', 'click', 'scroll', 'download', 'form_submit', 'purchase', 'add_to_cart', 'view_product', 'search', 'hover', 'exit_intent', 'form_fill', 'profile_update', 'profile_form_submitted', 'profile_form_skipped', 'custom_event', 'page_leave') NOT NULL,
    `page_url` TEXT NOT NULL,
    `page_title` VARCHAR(500) NULL,
    `referrer_url` TEXT NULL,
    `user_agent` TEXT NULL,
    `ip_address` VARCHAR(45) NULL,
    `country` VARCHAR(2) NULL,
    `city` VARCHAR(100) NULL,
    `device_type` ENUM('desktop', 'mobile', 'tablet') NULL,
    `browser` VARCHAR(100) NULL,
    `os` VARCHAR(100) NULL,
    `screen_resolution` VARCHAR(20) NULL,
    `viewport_size` VARCHAR(20) NULL,
    `page_load_time` INTEGER NULL,
    `scroll_depth` INTEGER NULL,
    `scroll_percentage` INTEGER NULL,
    `custom_data` JSON NULL,
    `element_selector` VARCHAR(500) NULL,
    `element_text` VARCHAR(500) NULL,
    `element_position` VARCHAR(50) NULL,
    `click_x` INTEGER NULL,
    `click_y` INTEGER NULL,
    `form_data` JSON NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `events_site_id_created_at_idx`(`site_id`, `created_at`),
    INDEX `events_visitor_id_idx`(`visitor_id`),
    INDEX `events_session_id_idx`(`session_id`),
    INDEX `events_event_type_idx`(`event_type`),
    INDEX `events_site_id_event_type_created_at_idx`(`site_id`, `event_type`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `sites` ADD CONSTRAINT `sites_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `events` ADD CONSTRAINT `events_site_id_fkey` FOREIGN KEY (`site_id`) REFERENCES `sites`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
