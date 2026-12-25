<<<<<<< HEAD
import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import type { AuthUser } from '../common/types/auth-user.js';
import { PaymentsService } from './payments.service.js';
=======
import { Controller, Get, Param, Post } from "@nestjs/common";
import { CurrentUser } from "../common/decorators/current-user.decorator.js";
import { Roles } from "../common/decorators/roles.decorator.js";
import type { AuthUser } from "../common/types/auth-user.js";
import { PaymentsService } from "./payments.service.js";
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be

@Controller('payments')
@Roles('STUDENT', 'INSTRUCTOR', 'ADMIN')
export class PaymentsController {
<<<<<<< HEAD
  constructor(private readonly payments: PaymentsService) {}

  @Get('methods')
  methods() {
    const pp = this.payments.getPayPalConfig();
    return {
      methods: ['QR', 'PAYPAL'],
      qr: { enabled: true },
      paypal: { enabled: pp.configured, mode: pp.mode, usdRate: pp.usdRate },
    };
  }

  // Frontend gọi lặp 3-5 giây/lần để biết đã thanh toán chưa
  @Get(':txnRef/status')
  status(@CurrentUser() user: AuthUser, @Param('txnRef') txnRef: string) {
    return this.payments.getStatus(user.id, txnRef);
  }

  // Tạo đơn PayPal và lấy link redirect sang PayPal Checkout
  @Post('paypal/:txnRef/order')
  createPayPalOrder(@CurrentUser() user: AuthUser, @Param('txnRef') txnRef: string) {
    return this.payments.createPayPalOrder(user.id, txnRef);
  }

  // Xác nhận (capture) giao dịch PayPal sau khi người dùng thanh toán xong quay lại web
  @Post('paypal/:txnRef/capture')
  capturePayPalOrder(
    @CurrentUser() user: AuthUser,
    @Param('txnRef') txnRef: string,
    @Body() body?: { orderId?: string },
  ) {
    return this.payments.capturePayPalOrder(user.id, txnRef, body?.orderId);
  }

  // DEV: giả lập chuyển khoản (chỉ bật khi ENABLE_DEV_PAYMENT_BYPASS=true)
  @Post('dev/:txnRef/confirm')
  devConfirm(@CurrentUser() user: AuthUser, @Param('txnRef') txnRef: string) {
    return this.payments.devConfirm(user.id, txnRef);
  }
=======
    constructor(private readonly payments: PaymentsService) { }
    // Frontend gọi lặp 3-5 giây/lần để biết đã thanh toán chưa
    @Get(':txnRef/status')
    status(@CurrentUser() user: AuthUser, @Param('txnRef') txnRef: string) {
        return this.payments.getStatus(user.id, txnRef);
    }
    //DEV:gia lap chuyen khoan
    @Post('dev/:txnRef/confirm')
    devConfirm(@CurrentUser() user:AuthUser,@Param('txnRef') txnRef:string){
        return this.payments.devConfirm(user.id,txnRef);
    }
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
}