-- AlterTable
ALTER TABLE `SupportTicket`
  ADD COLUMN `resolutionNote` TEXT NULL,
  ADD COLUMN `archivedAt` DATETIME(3) NULL;

-- CreateIndex
CREATE INDEX `SupportTicket_archivedAt_status_updatedAt_idx` ON `SupportTicket`(`archivedAt`, `status`, `updatedAt`);
