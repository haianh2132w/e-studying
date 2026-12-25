import { Module } from '@nestjs/common';
import { SupportService } from './support.service.js';
import { SupportController } from './support.controller.js';
import { AdminSupportController } from './admin-support.controller.js';

@Module({
  providers: [SupportService],
  controllers: [SupportController, AdminSupportController],
})
export class SupportModule {}
