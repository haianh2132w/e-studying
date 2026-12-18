-- Add PAYPAL to Payment.method enum
ALTER TABLE `Payment`
  MODIFY `method` ENUM('FREE', 'QR', 'PAYPAL', 'VNPAY') NOT NULL;
