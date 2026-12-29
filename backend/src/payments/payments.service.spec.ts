import {
  BadGatewayException,
  BadRequestException,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PaymentsService } from './payments.service.js';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

describe('PaymentsService', () => {
  const originalEnv = { ...process.env };
  let prisma: ReturnType<typeof createPrismaMock>;
  let service: PaymentsService;

  beforeEach(() => {
    process.env = { ...originalEnv };
    prisma = createPrismaMock();
    service = new PaymentsService(prisma as any);
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.unstubAllGlobals();
  });

  describe('config & helpers', () => {
    it('getExpireAt honors valid PAYMENT_EXPIRE_MINUTES and defaults to 30', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));

      process.env.PAYMENT_EXPIRE_MINUTES = '45';
      expect(service.getExpireAt().toISOString()).toBe('2026-01-01T00:45:00.000Z');

      process.env.PAYMENT_EXPIRE_MINUTES = '2000';
      expect(service.getExpireAt().toISOString()).toBe('2026-01-01T00:30:00.000Z');

      process.env.PAYMENT_EXPIRE_MINUTES = 'abc';
      expect(service.getExpireAt().toISOString()).toBe('2026-01-01T00:30:00.000Z');
      vi.useRealTimers();
    });

    it('getBankInfo and getPayPalConfig parse env safely', () => {
      process.env.VIETQR_BANK_ID = ' MB ';
      process.env.VIETQR_ACCOUNT_NO = ' 999 ';
      process.env.VIETQR_ACCOUNT_NAME = ' ACME ';
      expect(service.getBankInfo()).toEqual({ bankId: 'MB', accountNo: '999', accountName: 'ACME' });

      process.env.PAYPAL_CLIENT_ID = 'cid';
      process.env.PAYPAL_CLIENT_SECRET = 'sec';
      process.env.PAYPAL_MODE = 'live';
      process.env.PAYPAL_USD_RATE = '24000';
      expect(service.getPayPalConfig()).toEqual({
        configured: true,
        clientId: 'cid',
        clientSecret: 'sec',
        mode: 'live',
        usdRate: 24000,
        baseUrl: 'https://api-m.paypal.com',
      });
    });

    it('vndToUsd rounds to 2 decimals with $0.50 floor', () => {
      process.env.PAYPAL_USD_RATE = '25000';
      expect(service.vndToUsd(new Prisma.Decimal(1000))).toEqual({ usdAmount: '0.50', exchangeRate: 25000 });
      expect(service.vndToUsd(new Prisma.Decimal(100000))).toEqual({ usdAmount: '4.00', exchangeRate: 25000 });
      expect(service.vndToUsd(123456)).toEqual({ usdAmount: '4.94', exchangeRate: 25000 });
    });

    it('buildQrUrl throws when bank config missing and formats VietQR URL otherwise', () => {
      delete process.env.VIETQR_BANK_ID;
      delete process.env.VIETQR_ACCOUNT_NO;
      expect(() => service.buildQrUrl(new Prisma.Decimal(100000), 'PRG123')).toThrow(
        InternalServerErrorException,
      );

      process.env.VIETQR_BANK_ID = 'MB';
      process.env.VIETQR_ACCOUNT_NO = '0123456789';
      process.env.VIETQR_ACCOUNT_NAME = 'TEST CO';
      const url = service.buildQrUrl(new Prisma.Decimal(150000), 'PRG123');
      expect(url).toContain('https://img.vietqr.io/image/MB-0123456789-compact2.png');
      expect(url).toContain('amount=150000');
      expect(url).toContain('addInfo=PRG123');
    });
  });

  describe('expireStalePayments', () => {
    it('returns 0 when no stale payments exist', async () => {
      prisma.payment.findMany.mockResolvedValue([]);
      await expect(service.expireStalePayments(5)).resolves.toBe(0);
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('marks stale zero-received payments FAILED and cancels PENDING enrollments', async () => {
      prisma.payment.findMany.mockResolvedValue([{ id: 1, enrollmentId: 10 }]);
      prisma.payment.updateMany.mockResolvedValue({ count: 1 });
      prisma.enrollment.updateMany.mockResolvedValue({ count: 1 });

      await expect(service.expireStalePayments()).resolves.toBe(1);
      expect(prisma.payment.updateMany).toHaveBeenCalled();
      expect(prisma.enrollment.updateMany).toHaveBeenCalled();
    });
  });

  describe('PayPal flow', () => {
    beforeEach(() => {
      process.env.PAYPAL_CLIENT_ID = 'cid';
      process.env.PAYPAL_CLIENT_SECRET = 'sec';
      process.env.PAYPAL_MODE = 'sandbox';
      process.env.PAYPAL_USD_RATE = '25000';
      process.env.FRONTEND_URL = 'https://app.example.com/';
    });

    it('createPayPalOrder handles ownership, method, alreadyPaid, and unconfigured errors', async () => {
      prisma.payment.findUnique.mockResolvedValueOnce(null);
      await expect(service.createPayPalOrder(1, 'REF')).rejects.toThrow(NotFoundException);

      prisma.payment.findUnique.mockResolvedValueOnce({ method: 'QR', enrollment: { userId: 1 } });
      await expect(service.createPayPalOrder(1, 'REF')).rejects.toThrow(BadRequestException);

      prisma.payment.findUnique.mockResolvedValueOnce({
        method: 'PAYPAL',
        status: 'SUCCESS',
        enrollment: { userId: 1 },
      });
      await expect(service.createPayPalOrder(1, 'REF')).resolves.toEqual({
        alreadyPaid: true,
        status: 'SUCCESS',
      });

      delete process.env.PAYPAL_CLIENT_ID;
      prisma.payment.findUnique.mockResolvedValueOnce({
        method: 'PAYPAL',
        status: 'PENDING',
        amount: new Prisma.Decimal(100000),
        enrollment: { userId: 1, course: { title: 'JS' } },
      });
      await expect(service.createPayPalOrder(1, 'REF')).rejects.toThrow(ServiceUnavailableException);
    });

    it('createPayPalOrder creates order and persists gatewayTxnNo', async () => {
      prisma.payment.findUnique.mockResolvedValue({
        id: 10,
        txnRef: 'PRG1',
        method: 'PAYPAL',
        status: 'PENDING',
        amount: new Prisma.Decimal(100000),
        enrollment: { userId: 1, course: { title: 'NodeJS' }, class: null },
      });
      prisma.payment.update.mockResolvedValue({});

      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce({ ok: true, json: async () => ({ access_token: 'pp-tok' }) })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            id: 'ORDER-123',
            links: [{ rel: 'approve', href: 'https://sandbox.paypal.com/approve' }],
          }),
        });
      vi.stubGlobal('fetch', fetchMock);

      const res = await service.createPayPalOrder(1, 'PRG1');

      expect(res.orderId).toBe('ORDER-123');
      expect(res.approveUrl).toBe('https://sandbox.paypal.com/approve');
      expect(prisma.payment.update).toHaveBeenCalledWith({
        where: { id: 10 },
        data: { gatewayTxnNo: 'ORDER-123' },
      });
    });

    it('createPayPalOrder throws BadGatewayException when OAuth fails', async () => {
      vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
      prisma.payment.findUnique.mockResolvedValue({
        id: 10,
        txnRef: 'PRG1',
        method: 'PAYPAL',
        status: 'PENDING',
        amount: new Prisma.Decimal(100000),
        enrollment: { userId: 1, course: { title: 'NodeJS' }, class: null },
      });
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500, text: async () => 'err' }));

      await expect(service.createPayPalOrder(1, 'PRG1')).rejects.toThrow(BadGatewayException);
    });

    it('capturePayPalOrder validates orderId mismatch, incomplete capture, and settles completed capture', async () => {
      prisma.payment.findUnique.mockResolvedValue({
        id: 10,
        txnRef: 'PRG1',
        method: 'PAYPAL',
        status: 'PENDING',
        gatewayTxnNo: 'ORDER-1',
        amount: new Prisma.Decimal(100000),
        receivedAmount: new Prisma.Decimal(0),
        enrollmentId: 5,
        enrollment: { userId: 1, classId: null },
      });

      await expect(service.capturePayPalOrder(1, 'PRG1', 'OTHER')).rejects.toThrow(BadRequestException);

      vi.stubGlobal(
        'fetch',
        vi
          .fn()
          .mockResolvedValueOnce({ ok: true, json: async () => ({ access_token: 'pp-tok' }) })
          .mockResolvedValueOnce({
            ok: true,
            json: async () => ({ status: 'PENDING' }),
          }),
      );
      await expect(service.capturePayPalOrder(1, 'PRG1', 'ORDER-1')).rejects.toThrow(
        BadRequestException,
      );

      vi.stubGlobal(
        'fetch',
        vi
          .fn()
          .mockResolvedValueOnce({ ok: true, json: async () => ({ access_token: 'pp-tok' }) })
          .mockResolvedValueOnce({
            ok: true,
            json: async () => ({
              id: 'ORDER-1',
              status: 'COMPLETED',
              purchase_units: [
                {
                  reference_id: 'PRG1',
                  payments: { captures: [{ id: 'CAP-1', custom_id: 'PRG1' }] },
                },
              ],
            }),
          }),
      );
      prisma.payment.updateMany.mockResolvedValue({ count: 1 });
      prisma.enrollment.update.mockResolvedValue({});

      const res = await service.capturePayPalOrder(1, 'PRG1', 'ORDER-1');
      expect(res).toEqual({ status: 'SUCCESS' });
    });
  });

  describe('settle, getStatus & devConfirm', () => {
    it('settle handles missing, alreadyProcessed, failure, and class success', async () => {
      prisma.payment.findUnique.mockResolvedValueOnce(null);
      await expect(service.settle('NOPE', true)).rejects.toThrow(NotFoundException);

      prisma.payment.findUnique.mockResolvedValueOnce({
        id: 1,
        status: 'SUCCESS',
        amount: new Prisma.Decimal(100),
        receivedAmount: new Prisma.Decimal(100),
        enrollment: { classId: null },
      });
      prisma.payment.updateMany.mockResolvedValueOnce({ count: 0 });
      await expect(service.settle('PRG', true)).resolves.toEqual({
        status: 'SUCCESS',
        alreadyProcessed: true,
      });

      prisma.payment.findUnique.mockResolvedValueOnce({
        id: 1,
        enrollmentId: 2,
        status: 'PENDING',
        amount: new Prisma.Decimal(100),
        receivedAmount: new Prisma.Decimal(0),
        enrollment: { classId: null },
      });
      prisma.payment.updateMany.mockResolvedValueOnce({ count: 1 });
      prisma.enrollment.updateMany.mockResolvedValueOnce({ count: 1 });
      await expect(service.settle('PRG', false)).resolves.toEqual({ status: 'FAILED' });

      prisma.payment.findUnique.mockResolvedValueOnce({
        id: 1,
        enrollmentId: 2,
        status: 'PENDING',
        amount: new Prisma.Decimal(100000),
        receivedAmount: new Prisma.Decimal(0),
        enrollment: { userId: 7, classId: 9 },
      });
      prisma.payment.updateMany.mockResolvedValueOnce({ count: 1 });
      prisma.enrollment.update.mockResolvedValueOnce({});
      prisma.classStudent.upsert.mockResolvedValueOnce({});
      await expect(service.settle('PRG', true, 'GW1')).resolves.toEqual({ status: 'SUCCESS' });
      expect(prisma.classStudent.upsert).toHaveBeenCalled();
    });

    it('getStatus hides foreign payments and lazily expires stale zero-received QR payments', async () => {
      prisma.payment.findUnique.mockResolvedValueOnce({ enrollment: { userId: 99 } });
      await expect(service.getStatus(1, 'PRG')).rejects.toThrow(NotFoundException);

      prisma.payment.findUnique.mockResolvedValueOnce({
        id: 1,
        enrollmentId: 2,
        txnRef: 'PRG1',
        method: 'QR',
        status: 'PENDING',
        amount: new Prisma.Decimal(100000),
        receivedAmount: new Prisma.Decimal(0),
        expiresAt: new Date(Date.now() - 10_000),
        paidAt: null,
        enrollment: { userId: 1, status: 'PENDING', courseId: 5, classId: null },
      });
      prisma.payment.updateMany.mockResolvedValue({ count: 1 });
      prisma.enrollment.updateMany.mockResolvedValue({ count: 1 });

      const res = await service.getStatus(1, 'PRG1');
      expect(res.status).toBe('FAILED');
      expect(res.expired).toBe(true);
      expect(res.remainingAmount).toBe('100000');
    });

    it('devConfirm is gated by NODE_ENV=development and ENABLE_DEV_PAYMENT_BYPASS=true', async () => {
      process.env.NODE_ENV = 'test';
      await expect(service.devConfirm(1, 'PRG1')).rejects.toThrow(NotFoundException);

      process.env.NODE_ENV = 'development';
      process.env.ENABLE_DEV_PAYMENT_BYPASS = 'true';
      prisma.payment.findUnique.mockResolvedValueOnce({
        id: 1,
        method: 'PAYPAL',
        enrollment: { userId: 1 },
      });
      await expect(service.devConfirm(1, 'PRG1')).rejects.toThrow(BadRequestException);

      prisma.payment.findUnique.mockResolvedValue({
        id: 1,
        enrollmentId: 2,
        method: 'QR',
        status: 'PENDING',
        amount: new Prisma.Decimal(100),
        receivedAmount: new Prisma.Decimal(0),
        enrollment: { userId: 1, classId: null },
      });
      prisma.payment.updateMany.mockResolvedValue({ count: 1 });
      prisma.enrollment.update.mockResolvedValue({});
      await expect(service.devConfirm(1, 'PRG1')).resolves.toEqual({ status: 'SUCCESS' });
    });
  });

  describe('SePay webhook', () => {
    it('verifySepayKey performs constant-time check against Apikey header', () => {
      delete process.env.SEPAY_WEBHOOK_KEY;
      expect(service.verifySepayKey('Apikey secret')).toBe(false);

      process.env.SEPAY_WEBHOOK_KEY = 'secret-key';
      expect(service.verifySepayKey(undefined)).toBe(false);
      expect(service.verifySepayKey('Apikey wrong')).toBe(false);
      expect(service.verifySepayKey('Apikey secret-key')).toBe(true);
    });

    it('handleSepay ignores outgoing transfers, unrecognized ref, and rejects non-positive amount', async () => {
      await expect(
        service.handleSepay({ id: 1, transferType: 'out', transferAmount: 1000, content: 'PRG1234567890123abcd1234' } as any),
      ).resolves.toMatchObject({ success: true });

      await expect(
        service.handleSepay({ id: 1, transferType: 'in', transferAmount: 1000, content: 'no ref' } as any),
      ).resolves.toMatchObject({ success: true });

      await expect(
        service.handleSepay({ id: 1, transferType: 'in', transferAmount: 0, content: 'PRG1234567890123abcd1234' } as any),
      ).resolves.toMatchObject({ success: false });
    });

    it('handleSepay handles duplicate P2002 idempotently', async () => {
      prisma.payment.findUnique.mockResolvedValue({
        id: 1,
        method: 'QR',
        status: 'PENDING',
        amount: new Prisma.Decimal(100000),
        receivedAmount: new Prisma.Decimal(0),
        enrollment: { userId: 1, classId: null },
      });
      prisma.paymentTransaction.create.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('dup', { code: 'P2002', clientVersion: '6.19.3' }),
      );

      const res = await service.handleSepay({
        id: 99,
        transferType: 'in',
        transferAmount: 100000,
        content: 'CK PRG1234567890123abcd1234',
      } as any);

      expect(res).toEqual({ success: true, message: 'Đã xử lý trước đó' });
    });

    it('handleSepay records partial payment without activating enrollment', async () => {
      vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
      prisma.payment.findUnique.mockResolvedValue({
        id: 1,
        enrollmentId: 5,
        method: 'QR',
        status: 'PENDING',
        amount: new Prisma.Decimal(100000),
        receivedAmount: new Prisma.Decimal(0),
        enrollment: { userId: 1, classId: null },
      });
      prisma.paymentTransaction.create.mockResolvedValue({});
      prisma.payment.update.mockResolvedValue({
        amount: new Prisma.Decimal(100000),
        receivedAmount: new Prisma.Decimal(40000),
      });

      const res = await service.handleSepay({
        id: 100,
        transferType: 'in',
        transferAmount: 40000,
        content: 'PRG1234567890123abcd1234',
      } as any);

      expect(res.success).toBe(false);
      expect(res.remainingAmount).toBe('60000');
      expect(prisma.enrollment.update).not.toHaveBeenCalled();
    });

    it('handleSepay recovers FAILED payment and activates enrollment + classStudent when cumulative amount suffices', async () => {
      prisma.payment.findUnique.mockResolvedValue({
        id: 1,
        enrollmentId: 5,
        method: 'QR',
        status: 'FAILED',
        amount: new Prisma.Decimal(100000),
        receivedAmount: new Prisma.Decimal(40000),
        enrollment: { userId: 7, classId: 12 },
      });
      prisma.paymentTransaction.create.mockResolvedValue({});
      prisma.payment.update.mockResolvedValue({
        amount: new Prisma.Decimal(100000),
        receivedAmount: new Prisma.Decimal(100000),
      });
      prisma.payment.updateMany.mockResolvedValue({ count: 1 });
      prisma.enrollment.update.mockResolvedValue({});
      prisma.classStudent.upsert.mockResolvedValue({});

      const res = await service.handleSepay({
        id: 101,
        transferType: 'in',
        transferAmount: 60000,
        content: 'PRG1234567890123ABCD1234',
      } as any);

      expect(res.success).toBe(true);
      expect(prisma.payment.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 1, status: { in: ['PENDING', 'FAILED'] } },
        }),
      );
      expect(prisma.classStudent.upsert).toHaveBeenCalled();
    });
  });
});
