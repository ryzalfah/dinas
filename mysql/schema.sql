CREATE TABLE IF NOT EXISTS `user` (
  `id` VARCHAR(36) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `emailVerified` BOOLEAN NOT NULL DEFAULT FALSE,
  `image` TEXT NULL,
  `role` VARCHAR(32) NOT NULL DEFAULT 'user',
  `phone` VARCHAR(40) NULL,
  `address` VARCHAR(500) NULL,
  `city` VARCHAR(100) NULL,
  `bio` VARCHAR(300) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_email_unique` (`email`),
  KEY `user_role_idx` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `session` (
  `id` VARCHAR(36) NOT NULL,
  `expiresAt` DATETIME(3) NOT NULL,
  `token` VARCHAR(255) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  `ipAddress` VARCHAR(45) NULL,
  `userAgent` TEXT NULL,
  `userId` VARCHAR(36) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `session_token_unique` (`token`),
  KEY `session_user_id_idx` (`userId`),
  KEY `session_expires_at_idx` (`expiresAt`),
  CONSTRAINT `session_user_fk` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `account` (
  `id` VARCHAR(36) NOT NULL,
  `accountId` VARCHAR(255) NOT NULL,
  `providerId` VARCHAR(100) NOT NULL,
  `userId` VARCHAR(36) NOT NULL,
  `accessToken` TEXT NULL,
  `refreshToken` TEXT NULL,
  `idToken` TEXT NULL,
  `accessTokenExpiresAt` DATETIME(3) NULL,
  `refreshTokenExpiresAt` DATETIME(3) NULL,
  `scope` TEXT NULL,
  `password` TEXT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `account_provider_account_unique` (`providerId`, `accountId`),
  KEY `account_user_id_idx` (`userId`),
  CONSTRAINT `account_user_fk` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `verification` (
  `id` VARCHAR(36) NOT NULL,
  `identifier` VARCHAR(255) NOT NULL,
  `value` TEXT NOT NULL,
  `expiresAt` DATETIME(3) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `verification_identifier_idx` (`identifier`),
  KEY `verification_expires_at_idx` (`expiresAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `destinations` (
  `id` CHAR(36) NOT NULL,
  `slug` VARCHAR(160) NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `category` VARCHAR(120) NOT NULL,
  `description` TEXT NULL,
  `address` VARCHAR(500) NOT NULL,
  `image_url` TEXT NULL,
  `image_urls` JSON NOT NULL,
  `ticket_price_adult` INT UNSIGNED NOT NULL DEFAULT 0,
  `ticket_price_child` INT UNSIGNED NOT NULL DEFAULT 0,
  `vehicle_prices` JSON NOT NULL,
  `contact_phone` VARCHAR(40) NULL,
  `contact_email` VARCHAR(254) NULL,
  `facebook_url` VARCHAR(500) NULL,
  `instagram_url` VARCHAR(500) NULL,
  `tiktok_url` VARCHAR(500) NULL,
  `opening_hours` VARCHAR(500) NULL,
  `facilities` JSON NOT NULL,
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `destinations_slug_unique` (`slug`),
  KEY `destinations_active_name_idx` (`is_active`, `name`),
  KEY `destinations_created_idx` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `visitor_counts` (
  `destination_id` CHAR(36) NOT NULL,
  `visit_date` DATE NOT NULL,
  `visitor_count` INT UNSIGNED NOT NULL,
  `report_data` JSON NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`destination_id`, `visit_date`),
  KEY `visitor_counts_visit_date_idx` (`visit_date`),
  CONSTRAINT `visitor_counts_destination_fk` FOREIGN KEY (`destination_id`) REFERENCES `destinations` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `destination_payment_settings` (
  `destination_id` CHAR(36) NOT NULL,
  `qris_static_payload` VARCHAR(2000) NOT NULL,
  `updated_by` VARCHAR(36) NULL,
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`destination_id`),
  CONSTRAINT `destination_payment_settings_destination_fk` FOREIGN KEY (`destination_id`) REFERENCES `destinations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `destination_payment_settings_user_fk` FOREIGN KEY (`updated_by`) REFERENCES `user` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ticket_orders` (
  `id` CHAR(36) NOT NULL,
  `order_id` VARCHAR(64) NOT NULL,
  `ticket_code` VARCHAR(50) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `destination_id` CHAR(36) NULL,
  `destination_slug` VARCHAR(160) NOT NULL,
  `destination_name` VARCHAR(150) NOT NULL,
  `buyer_name` VARCHAR(120) NOT NULL,
  `buyer_email` VARCHAR(254) NOT NULL,
  `buyer_phone` VARCHAR(24) NOT NULL,
  `visit_date` DATE NOT NULL,
  `adult_count` TINYINT UNSIGNED NOT NULL,
  `child_count` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `vehicle_type` VARCHAR(30) NOT NULL,
  `vehicle_label` VARCHAR(80) NOT NULL,
  `adult_unit_price` INT UNSIGNED NOT NULL,
  `child_unit_price` INT UNSIGNED NOT NULL,
  `vehicle_price` INT UNSIGNED NOT NULL,
  `total_amount` BIGINT UNSIGNED NOT NULL,
  `payment_status` ENUM('pending', 'paid', 'failed', 'refunded') NOT NULL DEFAULT 'pending',
  `provider_transaction_id` VARCHAR(255) NULL,
  `provider_payment_type` VARCHAR(80) NULL,
  `payment_deeplink_url` TEXT NULL,
  `payment_url` TEXT NULL,
  `payment_expires_at` DATETIME(3) NULL,
  `pending_static_amount` BIGINT UNSIGNED
    GENERATED ALWAYS AS (
      CASE
        WHEN `payment_status` = 'pending'
          AND `provider_payment_type` = 'qris-gopay-static'
        THEN `total_amount`
        ELSE NULL
      END
    ) STORED,
  `paid_at` DATETIME(3) NULL,
  `manual_payment_confirmed_by` VARCHAR(36) NULL,
  `manual_payment_confirmed_at` DATETIME(3) NULL,
  `manual_payment_confirmation_note` VARCHAR(1000) NULL,
  `manual_payment_reference` VARCHAR(200) NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `ticket_orders_order_id_unique` (`order_id`),
  UNIQUE KEY `ticket_orders_ticket_code_unique` (`ticket_code`),
  KEY `ticket_orders_user_created_idx` (`user_id`, `created_at`),
  KEY `ticket_orders_destination_date_idx` (`destination_id`, `visit_date`),
  KEY `ticket_orders_payment_status_idx` (`payment_status`, `payment_expires_at`),
  UNIQUE KEY `ticket_orders_pending_static_amount_unique` (`pending_static_amount`),
  CONSTRAINT `ticket_orders_user_fk` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ticket_orders_destination_fk` FOREIGN KEY (`destination_id`) REFERENCES `destinations` (`id`) ON DELETE SET NULL,
  CONSTRAINT `ticket_orders_manual_admin_fk` FOREIGN KEY (`manual_payment_confirmed_by`) REFERENCES `user` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ticket_verifications` (
  `id` CHAR(36) NOT NULL,
  `ticket_order_id` CHAR(36) NOT NULL,
  `verified_by` VARCHAR(36) NOT NULL,
  `verified_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `ticket_verifications_order_date_idx` (`ticket_order_id`, `verified_at`),
  CONSTRAINT `ticket_verifications_order_fk` FOREIGN KEY (`ticket_order_id`) REFERENCES `ticket_orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ticket_verifications_user_fk` FOREIGN KEY (`verified_by`) REFERENCES `user` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ticket_payment_notifications` (
  `notification_id` VARCHAR(200) NOT NULL,
  `notification_text_hash` CHAR(64) NOT NULL,
  `matched_ticket_order_id` CHAR(36) NULL,
  `received_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`notification_id`),
  KEY `ticket_payment_notifications_order_idx` (`matched_ticket_order_id`),
  CONSTRAINT `ticket_payment_notifications_order_fk` FOREIGN KEY (`matched_ticket_order_id`) REFERENCES `ticket_orders` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
