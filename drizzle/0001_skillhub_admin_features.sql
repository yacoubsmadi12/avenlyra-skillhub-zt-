ALTER TABLE `organizations` ADD COLUMN IF NOT EXISTS `auto_approve_videos` boolean NOT NULL DEFAULT false;
ALTER TABLE `skillhub_skill_videos` ADD COLUMN IF NOT EXISTS `hashtags` text;
ALTER TABLE `skillhub_notifications` ADD COLUMN IF NOT EXISTS `target_video_id` int NULL;

CREATE TABLE IF NOT EXISTS `skillhub_request_messages` (
  `id` int AUTO_INCREMENT NOT NULL,
  `request_id` int NOT NULL,
  `author_id` int NOT NULL,
  `body` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `skillhub_request_messages_request_fk` FOREIGN KEY (`request_id`) REFERENCES `skillhub_assistance_requests` (`id`) ON DELETE CASCADE,
  CONSTRAINT `skillhub_request_messages_author_fk` FOREIGN KEY (`author_id`) REFERENCES `skillhub_users` (`id`)
);

CREATE TABLE IF NOT EXISTS `skillhub_saved_videos` (
  `id` int AUTO_INCREMENT NOT NULL,
  `organization_id` int NOT NULL,
  `user_id` int NOT NULL,
  `video_id` int NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `skillhub_saved_videos_user_video_idx` (`user_id`, `video_id`),
  CONSTRAINT `skillhub_saved_videos_org_fk` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `skillhub_saved_videos_user_fk` FOREIGN KEY (`user_id`) REFERENCES `skillhub_users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `skillhub_saved_videos_video_fk` FOREIGN KEY (`video_id`) REFERENCES `skillhub_skill_videos` (`id`) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS `skillhub_audit_logs` (
  `id` int AUTO_INCREMENT NOT NULL,
  `organization_id` int NOT NULL,
  `actor_id` int NULL,
  `action` varchar(120) NOT NULL,
  `entity_type` varchar(80) NOT NULL,
  `entity_id` varchar(120) NULL,
  `metadata` json NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `skillhub_audit_logs_org_fk` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `skillhub_audit_logs_actor_fk` FOREIGN KEY (`actor_id`) REFERENCES `skillhub_users` (`id`) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS `skillhub_organization_integrations` (
  `id` int AUTO_INCREMENT NOT NULL,
  `organization_id` int NOT NULL,
  `kind` varchar(40) NOT NULL,
  `enabled` boolean NOT NULL DEFAULT false,
  `config` json NULL,
  `last_tested_at` timestamp NULL,
  `last_test_status` varchar(40) NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `skillhub_integrations_org_kind_idx` (`organization_id`, `kind`),
  CONSTRAINT `skillhub_integrations_org_fk` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE
);

ALTER TABLE `skillhub_notifications` ADD CONSTRAINT `skillhub_notifications_target_video_fk` FOREIGN KEY (`target_video_id`) REFERENCES `skillhub_skill_videos` (`id`) ON DELETE SET NULL;
