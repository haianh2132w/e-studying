<<<<<<< HEAD
import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
=======
import { Injectable, Logger } from '@nestjs/common';
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: nodemailer.Transporter | null;

  constructor() {
<<<<<<< HEAD
    const host = process.env.MAIL_HOST?.trim();
    const port = Number(process.env.MAIL_PORT) || 587;
    const user = process.env.MAIL_USER?.trim();
    const rawPass = process.env.MAIL_PASS ?? '';
    // Google App Password thường được copy kèm dấu cách (xxxx xxxx xxxx xxxx)
    const pass = host?.toLowerCase().includes('gmail.com')
      ? rawPass.replace(/\s+/g, '')
      : rawPass.trim();

    this.transporter = host
      ? nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      })
      : null;
    if (!this.transporter && process.env.NODE_ENV === 'production') {
      throw new Error('Thiếu cấu hình MAIL_HOST: không thể chạy production mà không có dịch vụ gửi email');
    }
=======
    const port = Number(process.env.MAIL_PORT);
    this.transporter = process.env.MAIL_HOST
      ? nodemailer.createTransport({
        host: process.env.MAIL_HOST,
        port,
        secure: port === 465,
        auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS },
      })
      : null;
    if (!this.transporter &&process.env.NODE_ENV==='production'){
      throw new Error('Thiếu cấu hình MAIL_HOST:không thể chạy production mà không có dịch vụ gửi email')
    }   
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  }

  async sendCode(to: string, subject: string, code: string) {
    if (!this.transporter) {
      this.logger.warn(`[DEV] Mã gửi tới ${to}: ${code}`);
      return;
    }
<<<<<<< HEAD
    try {
      await this.transporter.sendMail({
        from: process.env.MAIL_FROM || process.env.MAIL_USER,
        to,
        subject,
        text: `Mã của bạn là ${code}. Mã hết hạn sau 10 phút. Nếu không phải bạn yêu cầu, hãy bỏ qua email này.`,
      });
    } catch (err: any) {
      this.logger.error(`Gửi email tới ${to} thất bại: ${err?.message ?? err}`);
      if (err?.code === 'EAUTH' || err?.responseCode === 535) {
        throw new ServiceUnavailableException(
          'Không gửi được mã OTP: Sai thông tin đăng nhập SMTP (với Gmail cần dùng App Password 16 ký tự trong backend/.env, không dùng mật khẩu Gmail thường).',
        );
      }
      throw new ServiceUnavailableException(
        'Không gửi được email xác thực lúc này. Vui lòng kiểm tra cấu hình SMTP hoặc thử lại sau.',
      );
    }
=======
    await this.transporter.sendMail({
      from: process.env.MAIL_FROM || process.env.MAIL_USER,
      to,
      subject,
      text: `Mã của bạn là ${code}. Mã hết hạn sau 10 phút. Nếu không phải bạn yêu cầu, hãy bỏ qua email này.`,
    });
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
  }
}