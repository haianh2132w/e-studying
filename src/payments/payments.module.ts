import { Module } from '@nestjs/common';
import { PaymentsService } from './payments.service.js';
import { PaymentsController } from './payments.controller.js';
import { SepayWebhookController } from './sepay-webhook.controller.js';

@Module({
  providers: [PaymentsService],
  controllers: [PaymentsController,SepayWebhookController],
  exports: [PaymentsService]
})
export class PaymentsModule { }
