<<<<<<< HEAD
import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
=======
import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException, Logger, LoggerService } from '@nestjs/common';
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import * as crypto from 'crypto';
import { SepayWebhookDto } from './dto/sepay-webhook.dto.js';
<<<<<<< HEAD

=======
import { normalizeModuleId } from 'vite/module-runner';
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
  ) { }
  private readonly logger = new Logger(PaymentsService.name);
<<<<<<< HEAD

  getExpireAt(): Date {
    const raw = Number(process.env.PAYMENT_EXPIRE_MINUTES);
    const minutes = Number.isFinite(raw) && raw >= 1 && raw <= 1440 ? raw : 30;
    return new Date(Date.now() + minutes * 60 * 1000);
  }

  // Đánh dấu hết hạn các đơn PENDING đã quá thời gian mà chưa nhận được đồng nào
  async expireStalePayments(userId?: number): Promise<number> {
    const now = new Date();
    const stale = await this.prisma.payment.findMany({
      where: {
        status: 'PENDING',
        expiresAt: { lte: now },
        receivedAmount: { lte: 0 },
        ...(userId ? { enrollment: { userId } } : {}),
      },
      select: { id: true, enrollmentId: true },
    });
    if (stale.length === 0) return 0;

    const paymentIds = stale.map((p) => p.id);
    const enrollmentIds = stale.map((p) => p.enrollmentId);
    await this.prisma.$transaction([
      this.prisma.payment.updateMany({
        where: { id: { in: paymentIds }, status: 'PENDING', receivedAmount: { lte: 0 } },
        data: { status: 'FAILED' },
      }),
      this.prisma.enrollment.updateMany({
        where: { id: { in: enrollmentIds }, status: 'PENDING' },
        data: { status: 'CANCELLED' },
      }),
    ]);
    return stale.length;
  }

  getBankInfo() {
    return {
      bankId: process.env.VIETQR_BANK_ID?.trim() || '',
      accountNo: process.env.VIETQR_ACCOUNT_NO?.trim() || '',
      accountName: process.env.VIETQR_ACCOUNT_NAME?.trim() || '',
    };
  }

  getPayPalConfig() {
    const clientId = process.env.PAYPAL_CLIENT_ID?.trim() || '';
    const clientSecret = process.env.PAYPAL_CLIENT_SECRET?.trim() || '';
    const mode = process.env.PAYPAL_MODE?.trim().toLowerCase() === 'live' ? 'live' : 'sandbox';
    const rawRate = Number(process.env.PAYPAL_USD_RATE);
    const usdRate = Number.isFinite(rawRate) && rawRate > 0 ? rawRate : 25000;
    const baseUrl =
      mode === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';
    return {
      configured: Boolean(clientId && clientSecret),
      clientId,
      clientSecret,
      mode,
      usdRate,
      baseUrl,
    };
  }

  vndToUsd(amountVnd: Prisma.Decimal | number): { usdAmount: string; exchangeRate: number } {
    const { usdRate } = this.getPayPalConfig();
    const numericVnd = Number(amountVnd);
    const rawUsd = numericVnd / usdRate;
    const safeUsd = Math.max(0.5, Math.round(rawUsd * 100) / 100);
    return { usdAmount: safeUsd.toFixed(2), exchangeRate: usdRate };
  }

  private async getPayPalAccessToken(): Promise<{ token: string; baseUrl: string }> {
    const cfg = this.getPayPalConfig();
    if (!cfg.configured) {
      throw new ServiceUnavailableException(
        'PayPal chưa được cấu hình. Vui lòng điền PAYPAL_CLIENT_ID và PAYPAL_CLIENT_SECRET trong backend/.env.',
      );
    }
    const basic = Buffer.from(`${cfg.clientId}:${cfg.clientSecret}`).toString('base64');
    const res = await fetch(`${cfg.baseUrl}/v1/oauth2/token`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basic}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials',
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      this.logger.error(`PayPal OAuth failed (${res.status}): ${text}`);
      throw new BadGatewayException('Không kết nối được tới cổng thanh toán PayPal. Kiểm tra lại Client ID / Secret.');
    }
    const data = (await res.json()) as { access_token?: string };
    if (!data.access_token) {
      throw new BadGatewayException('Phản hồi xác thực PayPal không hợp lệ');
    }
    return { token: data.access_token, baseUrl: cfg.baseUrl };
  }

  async createPayPalOrder(userId: number, txnRef: string) {
    const p = await this.prisma.payment.findUnique({
      where: { txnRef },
      include: {
        enrollment: {
          include: {
            course: { select: { title: true } },
            class: { select: { title: true } },
          },
        },
      },
    });
    if (!p || p.enrollment.userId !== userId) {
      throw new NotFoundException('Không tìm thấy giao dịch');
    }
    if (p.method !== 'PAYPAL') {
      throw new BadRequestException('Giao dịch này không phải thanh toán PayPal');
    }
    if (p.status === 'SUCCESS') {
      return { alreadyPaid: true, status: 'SUCCESS' };
    }
    if (p.status !== 'PENDING') {
      throw new BadRequestException('Giao dịch đã hết hạn hoặc bị hủy. Vui lòng tạo đơn mới.');
    }

    const { token, baseUrl } = await this.getPayPalAccessToken();
    const { usdAmount, exchangeRate } = this.vndToUsd(p.amount);
    const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/+$/, '');
    const itemTitle =
      p.enrollment.course?.title || p.enrollment.class?.title || 'Programmize Enrollment';

    const orderRes = await fetch(`${baseUrl}/v2/checkout/orders`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [
          {
            reference_id: txnRef,
            custom_id: txnRef,
            description: itemTitle.slice(0, 120),
            amount: {
              currency_code: 'USD',
              value: usdAmount,
            },
          },
        ],
        application_context: {
          brand_name: 'Programmize',
          user_action: 'PAY_NOW',
          return_url: `${frontendUrl}/#/vnpay-sandbox?paypal=return&txnRef=${encodeURIComponent(txnRef)}`,
          cancel_url: `${frontendUrl}/#/vnpay-sandbox?paypal=cancel&txnRef=${encodeURIComponent(txnRef)}`,
        },
      }),
    });

    if (!orderRes.ok) {
      const text = await orderRes.text().catch(() => '');
      this.logger.error(`PayPal create order failed (${orderRes.status}): ${text}`);
      throw new BadGatewayException('Không tạo được đơn thanh toán PayPal. Vui lòng thử lại.');
    }

    const orderData = (await orderRes.json()) as {
      id: string;
      links?: { rel: string; href: string }[];
    };
    const approveUrl = orderData.links?.find((l) => l.rel === 'approve')?.href;
    if (!orderData.id || !approveUrl) {
      throw new BadGatewayException('PayPal không trả về liên kết thanh toán hợp lệ');
    }

    await this.prisma.payment.update({
      where: { id: p.id },
      data: { gatewayTxnNo: orderData.id },
    });

    return {
      orderId: orderData.id,
      approveUrl,
      usdAmount,
      exchangeRate,
    };
  }

  async capturePayPalOrder(userId: number, txnRef: string, orderId?: string) {
    const p = await this.prisma.payment.findUnique({
      where: { txnRef },
      include: { enrollment: true },
    });
    if (!p || p.enrollment.userId !== userId) {
      throw new NotFoundException('Không tìm thấy giao dịch');
    }
    if (p.method !== 'PAYPAL') {
      throw new BadRequestException('Giao dịch này không phải thanh toán PayPal');
    }
    if (p.status === 'SUCCESS') {
      return { status: 'SUCCESS', alreadyProcessed: true };
    }

    const targetOrderId = (orderId || p.gatewayTxnNo || '').trim();
    if (!targetOrderId) {
      throw new BadRequestException('Thiếu mã đơn PayPal (orderId)');
    }
    if (p.gatewayTxnNo && p.gatewayTxnNo !== targetOrderId) {
      throw new BadRequestException('Mã đơn PayPal không khớp với giao dịch này');
    }

    const { token, baseUrl } = await this.getPayPalAccessToken();
    const captureRes = await fetch(
      `${baseUrl}/v2/checkout/orders/${encodeURIComponent(targetOrderId)}/capture`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      },
    );

    const captureData = (await captureRes.json().catch(() => null)) as {
      status?: string;
      id?: string;
      purchase_units?: {
        reference_id?: string;
        custom_id?: string;
        payments?: { captures?: { id?: string; status?: string; custom_id?: string }[] };
      }[];
      message?: string;
    } | null;

    if (!captureRes.ok || !captureData) {
      this.logger.error(`PayPal capture failed (${captureRes.status}): ${JSON.stringify(captureData)}`);
      throw new BadGatewayException(
        captureData?.message || 'Không xác nhận được giao dịch PayPal. Vui lòng thử lại.',
      );
    }

    const firstUnit = captureData.purchase_units?.[0];
    const firstCapture = firstUnit?.payments?.captures?.[0];
    const matchedRef =
      firstCapture?.custom_id === txnRef ||
      firstUnit?.custom_id === txnRef ||
      firstUnit?.reference_id === txnRef ||
      captureData.id === p.gatewayTxnNo;

    if (captureData.status !== 'COMPLETED' || !matchedRef) {
      throw new BadRequestException('Giao dịch PayPal chưa hoàn tất thanh toán.');
    }

    const captureId = firstCapture?.id || targetOrderId;
    return this.settle(txnRef, true, captureId);
  }

=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  // Tạo URL ảnh QR 
  buildQrUrl(amount: Prisma.Decimal, txnRef: string): string {
    const { VIETQR_BANK_ID, VIETQR_ACCOUNT_NO, VIETQR_ACCOUNT_NAME } = process.env;
    if (!VIETQR_BANK_ID || !VIETQR_ACCOUNT_NO) {
      throw new InternalServerErrorException('Chưa cấu hình VietQR trong .env');
    }
    const qs = new URLSearchParams({
      amount: amount.toFixed(0),          // Decimal → chuỗi số nguyên, vd "499000"
      addInfo: txnRef,                    // nội dung chuyển khoản = mã giao dịch
      accountName: VIETQR_ACCOUNT_NAME ?? '',
    });
    return `https://img.vietqr.io/image/${VIETQR_BANK_ID}-${VIETQR_ACCOUNT_NO}-compact2.png?${qs}`;
  }

  // Chốt giao dịch (dùng chung cho mọi cổng) 
<<<<<<< HEAD
  async settle(
    txnRef: string,
    success: boolean,
    gatewayTxnNo?: string,
  ): Promise<{ status: string; alreadyProcessed?: boolean }> {
=======
  async settle(txnRef: string, success: boolean): Promise<{ status: string; alreadyProcessed?: boolean }> {
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
    return this.prisma.$transaction(async (tx) => {
      const p = await tx.payment.findUnique({
        where: { txnRef },
        include: { enrollment: true },
      });
      if (!p) throw new NotFoundException('Không tìm thấy giao dịch');

      // Chỉ đổi khi còn PENDING. count = số dòng thực sự được đổi.
      const { count } = await tx.payment.updateMany({
        where: { txnRef, status: 'PENDING' },
        data: success
<<<<<<< HEAD
          ? {
              status: 'SUCCESS',
              paidAt: new Date(),
              receivedAmount: p.receivedAmount.gt(p.amount) ? p.receivedAmount : p.amount,
              ...(gatewayTxnNo ? { gatewayTxnNo } : {}),
            }
          : { status: 'FAILED' },
      });
      if (count === 0) return { status: p.status, alreadyProcessed: true };
      if (!success) {
        await tx.enrollment.updateMany({
          where: { id: p.enrollmentId, status: 'PENDING' },
          data: { status: 'CANCELLED' },
        });
        return { status: 'FAILED' };
      }
=======
          ? { status: 'SUCCESS', paidAt: new Date() }
          : { status: 'FAILED' },
      });
      if (count === 0) return { status: p.status, alreadyProcessed: true };
      if (!success) return { status: 'FAILED' };
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be

      await tx.enrollment.update({
        where: { id: p.enrollmentId },
        data: { status: 'ACTIVE', pricePaid: p.amount },
      });

      if (p.enrollment.classId) {
        await tx.classStudent.upsert({
          where: { classId_userId: { classId: p.enrollment.classId, userId: p.enrollment.userId } },
          update: { status: 'ACTIVE' },
          create: { classId: p.enrollment.classId, userId: p.enrollment.userId, status: 'ACTIVE' },
        });
      }
      return { status: 'SUCCESS' };
    });
  }

  // Kiểm tra giao dịch có thuộc về user không
  private async findOwned(userId: number, txnRef: string) {
    const p = await this.prisma.payment.findUnique({
      where: { txnRef },
<<<<<<< HEAD
      select: {
        id: true,
        enrollmentId: true,
        status: true,
        method: true,
        amount: true,
        receivedAmount: true,
        expiresAt: true,
        enrollment: { select: { userId: true } },
      },
=======
      select: { status: true, method: true, enrollment: { select: { userId: true } } },
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
    });
    // Không có HOẶC không phải của mình → cùng một lỗi 404 (không lộ là có tồn tại)
    if (!p || p.enrollment.userId !== userId) throw new NotFoundException('Không tìm thấy giao dịch');
    return p;
  }

  async getStatus(userId: number, txnRef: string) {
    const p = await this.findOwned(userId, txnRef);
<<<<<<< HEAD
    const now = new Date();
    if (p.status === 'PENDING' && p.expiresAt && p.expiresAt <= now && p.receivedAmount.lte(0)) {
      await this.prisma.$transaction([
        this.prisma.payment.updateMany({
          where: { id: p.id, status: 'PENDING', receivedAmount: { lte: 0 } },
          data: { status: 'FAILED' },
        }),
        this.prisma.enrollment.updateMany({
          where: { id: p.enrollmentId, status: 'PENDING' },
          data: { status: 'CANCELLED' },
        }),
      ]);
      return {
        status: 'FAILED',
        expired: true,
        receivedAmount: p.receivedAmount.toString(),
        remainingAmount: p.amount.toString(),
        expiresAt: p.expiresAt,
      };
    }

    const remaining = p.amount.gt(p.receivedAmount)
      ? p.amount.sub(p.receivedAmount)
      : new Prisma.Decimal(0);
    return {
      status: p.status,
      method: p.method,
      expired: false,
      receivedAmount: p.receivedAmount.toString(),
      remainingAmount: remaining.toString(),
      expiresAt: p.expiresAt,
      qrUrl: p.method === 'QR' && p.status === 'PENDING' && remaining.gt(0) ? this.buildQrUrl(remaining, txnRef) : null,
      bankInfo: p.method === 'QR' ? this.getBankInfo() : null,
    };
=======
    return { status: p.status };
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  }

  // Chỉ dùng khi dev: giả lập "đã chuyển khoản"
  async devConfirm(userId: number, txnRef: string) {
<<<<<<< HEAD
    if (process.env.NODE_ENV !== 'development' || process.env.ENABLE_DEV_PAYMENT_BYPASS !== 'true') {
      throw new NotFoundException();
    }
    const p = await this.findOwned(userId, txnRef);
    if (p.method !== 'QR') throw new BadRequestException('Giao dịch này không phải thanh toán QR');
    return this.settle(txnRef, true, `DEV-${Date.now()}`);
=======
    if (process.env.NODE_ENV !== 'development'||process.env.ENABLE_DEV_PAYMENT_BYPASS!=='true') throw new NotFoundException();
    const p = await this.findOwned(userId, txnRef);
    if (p.method !== 'QR') throw new BadRequestException('Giao dịch này không phải thanh toán QR');
    return this.settle(txnRef, true);
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  }

  //Kiểm tra api key do sepay gửi
  verifySepayKey(authHeader?: string): boolean {
    const key = process.env.SEPAY_WEBHOOK_KEY;
    if (!key || !authHeader) return false;           // chưa cấu hình → từ chối hết
    // Băm hai chuỗi về cùng độ dài rồi so sánh "thời gian hằng"
    const a = crypto.createHash('sha256').update(authHeader).digest();
    const b = crypto.createHash('sha256').update(`Apikey ${key}`).digest();
    return crypto.timingSafeEqual(a, b);
  }

  //Tách mã đơn ra khỏi nội dung chuyển khoản
  private extractTxnRef(content: string): string | null {
    // txnRef = "PRG" + 13 chữ số (Date.now) + 8 ký tự hex
    const m = /PRG(\d{13})([0-9a-f]{8})/i.exec(content);
    return m ? `PRG${m[1]}${m[2].toLowerCase()}` : null;
  }

<<<<<<< HEAD
  //Xử lý một thông báo từ sepay (hỗ trợ cộng dồn nhiều lần chuyển khoản + chống trùng lặp theo sepay id)
  async handleSepay(
    dto: SepayWebhookDto,
  ): Promise<{ success: boolean; message: string; receivedAmount?: string; remainingAmount?: string }> {
=======
  //Xử lý một thông báo từ sepay
  async handleSepay(dto: SepayWebhookDto): Promise<{ success: boolean; message: string }> {
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
    // 1. Chỉ quan tâm tiền VÀO tài khoản
    if (dto.transferType !== 'in') return { success: true, message: 'Bỏ qua: không phải tiền vào' };

    // 2. Tìm mã đơn trong nội dung chuyển khoản
    const txnRef = this.extractTxnRef(dto.content);
    if (!txnRef) return { success: true, message: 'Bỏ qua: không có mã đơn' };

<<<<<<< HEAD
    const incoming = new Prisma.Decimal(dto.transferAmount);
    if (incoming.lte(0)) {
      return { success: false, message: 'Số tiền không hợp lệ' };
    }

    const gatewayTxnId = String(dto.id);

    // 3. Xử lý nguyên tử trong transaction: chống trùng webhook, cộng dồn số tiền và chốt đơn nếu đủ
    return this.prisma.$transaction(async (tx) => {
      const payment = await tx.payment.findUnique({
        where: { txnRef },
        include: { enrollment: true },
      });
      if (!payment || payment.method !== 'QR') {
        return { success: true, message: 'Bỏ qua: không khớp đơn nào' };
      }

      if (payment.status === 'SUCCESS') {
        return { success: true, message: 'Đã xử lý trước đó' };
      }

      // Chống cộng trùng nếu SePay gửi lặp cùng 1 mã giao dịch (kể cả gửi đồng thời)
      try {
        await tx.paymentTransaction.create({
          data: {
            paymentId: payment.id,
            gatewayTxnId,
            amount: incoming,
            referenceCode: dto.referenceCode ?? null,
          },
        });
      } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
          return { success: true, message: 'Đã xử lý trước đó' };
        }
        throw err;
      }

      // Cộng dồn số tiền đã nhận và ghi nhận mã giao dịch cổng thanh toán mới nhất
      const updated = await tx.payment.update({
        where: { id: payment.id },
        data: {
          receivedAmount: { increment: incoming },
          gatewayTxnNo: gatewayTxnId,
        },
        select: {
          id: true,
          amount: true,
          receivedAmount: true,
          status: true,
        },
      });

      // Nếu tổng tiền đã nhận vẫn chưa đủ: giữ nguyên đơn (hoặc giữ PENDING nếu đang FAILED vì quá hạn) và thông báo thiếu
      if (updated.receivedAmount.lt(updated.amount)) {
        const remaining = updated.amount.sub(updated.receivedAmount);
        this.logger.warn(
          `Chuyển thiếu: ${txnRef} cần ${updated.amount.toFixed(0)} đã nhận ${updated.receivedAmount.toFixed(0)} (lần này ${incoming.toFixed(0)}, sepay id ${dto.id})`,
        );
        return {
          success: false,
          message: 'Số tiền không đủ',
          receivedAmount: updated.receivedAmount.toString(),
          remainingAmount: remaining.toString(),
        };
      }

      // Đủ tiền → chốt đơn nguyên tử (chỉ 1 request đồng thời có thể đổi status → SUCCESS)
      const { count } = await tx.payment.updateMany({
        where: { id: payment.id, status: { in: ['PENDING', 'FAILED'] } },
        data: {
          status: 'SUCCESS',
          paidAt: new Date(),
          gatewayTxnNo: gatewayTxnId,
        },
      });
      if (count === 0) {
        return { success: true, message: 'Đã xử lý trước đó' };
      }

      await tx.enrollment.update({
        where: { id: payment.enrollmentId },
        data: { status: 'ACTIVE', pricePaid: payment.amount },
      });

      if (payment.enrollment.classId) {
        await tx.classStudent.upsert({
          where: {
            classId_userId: {
              classId: payment.enrollment.classId,
              userId: payment.enrollment.userId,
            },
          },
          update: { status: 'ACTIVE' },
          create: {
            classId: payment.enrollment.classId,
            userId: payment.enrollment.userId,
            status: 'ACTIVE',
          },
        });
      }

      return {
        success: true,
        message: 'Đã kích hoạt',
        receivedAmount: updated.receivedAmount.toString(),
        remainingAmount: '0',
      };
    });
=======
    // 3. Tìm Payment tương ứng
    const payment = await this.prisma.payment.findUnique({
      where: { txnRef },
      select: { amount: true, method: true },
    });
    if (!payment || payment.method !== 'QR') {
      return { success: true, message: 'Bỏ qua: không khớp đơn nào' };
    }

    // 4. Đối chiếu số tiền: chuyển thiếu thì KHÔNG kích hoạt
    if (new Prisma.Decimal(dto.transferAmount).lt(payment.amount)) {
      this.logger.warn(`Chuyển thiếu: ${txnRef} cần ${payment.amount} nhận ${dto.transferAmount} (sepay id ${dto.id})`);
      return { success: false, message: 'Số tiền không đủ' };
    }

    // 5. Chốt đơn (idempotent)
    const result = await this.settle(txnRef, true);
    return {
      success: true,
      message: result.alreadyProcessed ? 'Đã xử lý trước đó' : 'Đã kích hoạt',
    };
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  }
}