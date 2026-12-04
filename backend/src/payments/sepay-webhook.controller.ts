import { BadRequestException, Body, Controller, Headers, HttpCode, Post, UnauthorizedException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { Public } from '../common/decorators/public.decorator.js';      // chỉnh đường dẫn cho đúng dự án
import { SkipCsrf } from '../common/decorators/skip-csrf.decorator.js'; // chỉnh đường dẫn cho đúng dự án
import { PaymentsService } from './payments.service.js';
import { SepayWebhookDto } from './dto/sepay-webhook.dto.js';

@Controller('payments/sepay')
export class SepayWebhookController {
  constructor(private readonly payments: PaymentsService) { }

  @Public()
  @SkipCsrf()
  @Post('webhook')
  @HttpCode(200)
  async webhook(
    @Headers('authorization') auth: string | undefined,
    @Body() raw: Record<string, unknown>,
  ) {
    if (!this.payments.verifySepayKey(auth)) throw new UnauthorizedException();

    const dto = plainToInstance(SepayWebhookDto, raw);
    const errors = await validate(dto, { whitelist: true }); // trường lạ bị bỏ qua, không báo lỗi
    if (errors.length) throw new BadRequestException('Payload không hợp lệ');

    return this.payments.handleSepay(dto);
  }
}