-- AlterTable
ALTER TABLE `Payment` MODIFY `method` ENUM('FREE', 'QR', 'VNPAY') NOT NULL;
