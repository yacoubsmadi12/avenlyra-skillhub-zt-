ALTER TABLE `skillhub_skill_videos` ADD COLUMN IF NOT EXISTS `video_url` text NULL;

CREATE TABLE IF NOT EXISTS `skillhub_video_comments` (
  `id` int AUTO_INCREMENT NOT NULL,
  `organization_id` int NOT NULL,
  `video_id` int NOT NULL,
  `author_id` int NOT NULL,
  `body` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `skillhub_video_comments_org_fk` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE CASCADE,
  CONSTRAINT `skillhub_video_comments_video_fk` FOREIGN KEY (`video_id`) REFERENCES `skillhub_skill_videos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `skillhub_video_comments_author_fk` FOREIGN KEY (`author_id`) REFERENCES `skillhub_users` (`id`) ON DELETE CASCADE
);
