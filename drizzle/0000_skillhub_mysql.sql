CREATE TABLE IF NOT EXISTS `organizations` (
  `id` int AUTO_INCREMENT NOT NULL,
  `name` varchar(180) NOT NULL,
  `slug` varchar(120) NOT NULL,
  `logo_url` text,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `organizations_id` PRIMARY KEY(`id`),
  CONSTRAINT `organizations_slug_unique` UNIQUE(`slug`)
);

CREATE TABLE IF NOT EXISTS `skillhub_users` (
  `id` int AUTO_INCREMENT NOT NULL,
  `organization_id` int NOT NULL,
  `open_id` varchar(128),
  `username` varchar(80),
  `email` varchar(320) NOT NULL,
  `password_hash` text,
  `name` varchar(180) NOT NULL,
  `employee_id` varchar(80),
  `department` varchar(140),
  `job_title` varchar(180),
  `location` varchar(140),
  `avatar_url` text,
  `bio` text,
  `role` enum('admin','employee') NOT NULL DEFAULT 'employee',
  `status` enum('active','inactive','invited') NOT NULL DEFAULT 'active',
  `points` int NOT NULL DEFAULT 0,
  `last_signed_in` timestamp NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `skillhub_users_id` PRIMARY KEY(`id`),
  CONSTRAINT `skillhub_users_open_id_unique` UNIQUE(`open_id`),
  CONSTRAINT `skillhub_users_org_email_unique` UNIQUE(`organization_id`,`email`),
  CONSTRAINT `skillhub_users_org_username_unique` UNIQUE(`organization_id`,`username`),
  CONSTRAINT `skillhub_users_org_fk` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`)
);

CREATE TABLE IF NOT EXISTS `skillhub_auth_sessions` (
  `id` varchar(96) NOT NULL,
  `user_id` int NOT NULL,
  `expires_at` timestamp NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `skillhub_auth_sessions_id` PRIMARY KEY(`id`),
  CONSTRAINT `skillhub_auth_sessions_user_fk` FOREIGN KEY (`user_id`) REFERENCES `skillhub_users` (`id`) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS `skillhub_video_categories` (
  `id` int AUTO_INCREMENT NOT NULL,
  `organization_id` int NOT NULL,
  `name` varchar(140) NOT NULL,
  `description` text,
  `icon` varchar(64) NOT NULL DEFAULT 'sparkles',
  `accent_color` varchar(32) NOT NULL DEFAULT '#20c7b5',
  `is_active` boolean NOT NULL DEFAULT true,
  `display_order` int NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `skillhub_video_categories_id` PRIMARY KEY(`id`),
  CONSTRAINT `skillhub_categories_org_name_unique` UNIQUE(`organization_id`,`name`),
  CONSTRAINT `skillhub_categories_org_fk` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS `skillhub_skill_videos` (
  `id` int AUTO_INCREMENT NOT NULL,
  `organization_id` int NOT NULL,
  `owner_id` int NOT NULL,
  `category_id` int,
  `title` varchar(220) NOT NULL,
  `description` text NOT NULL,
  `storage_key` text,
  `thumbnail_key` text,
  `status` enum('pending','approved','rejected','archived') NOT NULL DEFAULT 'pending',
  `is_featured` boolean NOT NULL DEFAULT false,
  `duration_seconds` int,
  `views` int NOT NULL DEFAULT 0,
  `likes` int NOT NULL DEFAULT 0,
  `moderation_note` text,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `skillhub_skill_videos_id` PRIMARY KEY(`id`),
  CONSTRAINT `skillhub_videos_org_fk` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `skillhub_videos_owner_fk` FOREIGN KEY (`owner_id`) REFERENCES `skillhub_users` (`id`),
  CONSTRAINT `skillhub_videos_category_fk` FOREIGN KEY (`category_id`) REFERENCES `skillhub_video_categories` (`id`)
);

CREATE TABLE IF NOT EXISTS `skillhub_employee_follows` (
  `id` int AUTO_INCREMENT NOT NULL,
  `organization_id` int NOT NULL,
  `follower_id` int NOT NULL,
  `followed_id` int NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `skillhub_employee_follows_id` PRIMARY KEY(`id`),
  CONSTRAINT `skillhub_follows_pair_unique` UNIQUE(`organization_id`,`follower_id`,`followed_id`),
  CONSTRAINT `skillhub_follows_org_fk` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `skillhub_follows_follower_fk` FOREIGN KEY (`follower_id`) REFERENCES `skillhub_users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `skillhub_follows_followed_fk` FOREIGN KEY (`followed_id`) REFERENCES `skillhub_users` (`id`) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS `skillhub_assistance_requests` (
  `id` int AUTO_INCREMENT NOT NULL,
  `organization_id` int NOT NULL,
  `requester_id` int NOT NULL,
  `expert_id` int NOT NULL,
  `video_id` int,
  `title` varchar(220) NOT NULL,
  `description` text NOT NULL,
  `requested_skill` varchar(160),
  `preferred_at` timestamp NULL,
  `status` enum('pending','accepted','declined','scheduled','in_progress','completed','cancelled') NOT NULL DEFAULT 'pending',
  `rating` int,
  `completed_at` timestamp NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `skillhub_assistance_requests_id` PRIMARY KEY(`id`),
  CONSTRAINT `skillhub_requests_org_fk` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `skillhub_requests_requester_fk` FOREIGN KEY (`requester_id`) REFERENCES `skillhub_users` (`id`),
  CONSTRAINT `skillhub_requests_expert_fk` FOREIGN KEY (`expert_id`) REFERENCES `skillhub_users` (`id`),
  CONSTRAINT `skillhub_requests_video_fk` FOREIGN KEY (`video_id`) REFERENCES `skillhub_skill_videos` (`id`)
);

CREATE TABLE IF NOT EXISTS `skillhub_notifications` (
  `id` int AUTO_INCREMENT NOT NULL,
  `organization_id` int NOT NULL,
  `user_id` int NOT NULL,
  `type` varchar(80) NOT NULL,
  `title` varchar(220) NOT NULL,
  `body` text NOT NULL,
  `read_at` timestamp NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `skillhub_notifications_id` PRIMARY KEY(`id`),
  CONSTRAINT `skillhub_notifications_org_fk` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `skillhub_notifications_user_fk` FOREIGN KEY (`user_id`) REFERENCES `skillhub_users` (`id`) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS `skillhub_point_transactions` (
  `id` int AUTO_INCREMENT NOT NULL,
  `organization_id` int NOT NULL,
  `user_id` int NOT NULL,
  `points` int NOT NULL,
  `activity` varchar(120) NOT NULL,
  `reference_id` varchar(120),
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `skillhub_point_transactions_id` PRIMARY KEY(`id`),
  CONSTRAINT `skillhub_points_org_fk` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `skillhub_points_user_fk` FOREIGN KEY (`user_id`) REFERENCES `skillhub_users` (`id`) ON DELETE CASCADE
);
