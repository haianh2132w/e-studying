import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException, Logger, LoggerService } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import * as crypto from 'crypto';
import { SepayWebhookDto } from './dto/sepay-webhook.dto.js';
import { normalizeModuleId } from 'vite/module-runner';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
  ) { }
  private readonly logger = new Logger(PaymentsService.name);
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
  async settle(txnRef: string, success: boolean): Promise<{ status: string; alreadyProcessed?: boolean }> {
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
          ? { status: 'SUCCESS', paidAt: new Date() }
          : { status: 'FAILED' },
      });
      if (count === 0) return { status: p.status, alreadyProcessed: true };
      if (!success) return { status: 'FAILED' };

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
      select: { status: true, method: true, enrollment: { select: { userId: true } } },
    });
    // Không có HOẶC không phải của mình → cùng một lỗi 404 (không lộ là có tồn tại)
    if (!p || p.enrollment.userId !== userId) throw new NotFoundException('Không tìm thấy giao dịch');
    return p;
  }

  async getStatus(userId: number, txnRef: string) {
    const p = await this.findOwned(userId, txnRef);
    return { status: p.status };
  }

  // Chỉ dùng khi dev: giả lập "đã chuyển khoản"
  async devConfirm(userId: number, txnRef: string) {
    if (process.env.NODE_ENV !== 'development'||process.env.ENABLE_DEV_PAYMENT_BYPASS!=='true') throw new NotFoundException();
    const p = await this.findOwned(userId, txnRef);
    if (p.method !== 'QR') throw new BadRequestException('Giao dịch này không phải thanh toán QR');
    return this.settle(txnRef, true);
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

  //Xử lý một thông báo từ sepay
  async handleSepay(dto: SepayWebhookDto): Promise<{ success: boolean; message: string }> {
    // 1. Chỉ quan tâm tiền VÀO tài khoản
    if (dto.transferType !== 'in') return { success: true, message: 'Bỏ qua: không phải tiền vào' };

    // 2. Tìm mã đơn trong nội dung chuyển khoản
    const txnRef = this.extractTxnRef(dto.content);
    if (!txnRef) return { success: true, message: 'Bỏ qua: không có mã đơn' };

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
  }
}