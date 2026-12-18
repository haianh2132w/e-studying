-- Add title, status, recordUrl, materialUrl, assignment columns to ClassSession
ALTER TABLE `ClassSession`
  ADD COLUMN `title` VARCHAR(200) NULL,
  ADD COLUMN `status` VARCHAR(20) NOT NULL DEFAULT 'UPCOMING',
  ADD COLUMN `recordUrl` VARCHAR(500) NULL,
  ADD COLUMN `materialUrl` VARCHAR(500) NULL,
  ADD COLUMN `assignment` TEXT NULL;
