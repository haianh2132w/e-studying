import { BadRequestException, ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { EnrollmentsService } from './enrollments.service.js';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

describe('EnrollmentsService', () => {
  const user = { id: 5, email: 'stu@x.com', role: 'STUDENT' };

  function setup() {
    const prisma = createPrismaMock();
    const payments = {
      getPayPalConfig: vi.fn().mockReturnValue({ configured: true, usdRate: 25000, mode: 'sandbox', baseUrl: 'https://api-m.sandbox.paypal.com' }),
      getExpireAt: vi.fn(() => new Date(Date.now() + 30 * 60_000)),
      buildQrUrl: vi.fn(() => 'https://img.vietqr.io/qr.png'),
      getBankInfo: vi.fn(() => ({ bankId: 'MB', accountNo: '123', accountName: 'TEST' })),
      vndToUsd: vi.fn(() => ({ usdAmount: '4.00', exchangeRate: 25000 })),
      expireStalePayments: vi.fn().mockResolvedValue(0),
    };
    const service = new EnrollmentsService(prisma as any, payments as any);
    return { prisma, payments, service };
  }

  describe('create', () => {
    it('rejects neither or both courseId and classId', async () => {
      const { service } = setup();
      await expect(service.create(user, {})).rejects.toThrow(BadRequestException);
      await expect(service.create(user, { courseId: 1, classId: 2 })).rejects.toThrow(BadRequestException);
    });

    it('throws NotFoundException when course or class is missing/inactive', async () => {
      const { prisma, service } = setup();
      prisma.course.findFirst.mockResolvedValueOnce(null);
      await expect(service.create(user, { courseId: 1 })).rejects.toThrow(NotFoundException);

      prisma.class.findFirst.mockResolvedValueOnce(null);
      await expect(service.create(user, { classId: 2 })).rejects.toThrow(NotFoundException);
    });

    it('throws BadRequestException when class has already ended', async () => {
      const { prisma, service } = setup();
      prisma.class.findFirst.mockResolvedValue({
        id: 2,
        price: new Prisma.Decimal(100000),
        salePrice: null,
        endDate: new Date(Date.now() - 86400_000),
      });
      await expect(service.create(user, { classId: 2 })).rejects.toThrow(BadRequestException);
    });

    it('throws ConflictException when enrollment is already ACTIVE', async () => {
      const { prisma, service } = setup();
      prisma.course.findFirst.mockResolvedValue({
        id: 1,
        price: new Prisma.Decimal(100000),
        salePrice: null,
      });
      prisma.enrollment.findFirst.mockResolvedValue({ id: 9, status: 'ACTIVE' });

      await expect(service.create(user, { courseId: 1 })).rejects.toThrow(ConflictException);
    });

    it('activates free class immediately with FREE/SUCCESS payment and classStudent upsert', async () => {
      const { prisma, service } = setup();
      prisma.class.findFirst.mockResolvedValue({
        id: 2,
        title: 'Free Class',
        price: new Prisma.Decimal(0),
        salePrice: null,
        endDate: new Date(Date.now() + 86400_000),
      });
      prisma.enrollment.findFirst.mockResolvedValue(null);
      prisma.enrollment.create.mockResolvedValue({ id: 11, status: 'ACTIVE' });
      prisma.payment.upsert.mockResolvedValue({ id: 21, status: 'SUCCESS', method: 'FREE' });
      prisma.classStudent.upsert.mockResolvedValue({});

      const res = await service.create(user, { classId: 2 });

      expect(res.status).toBe('ACTIVE');
      expect(res.requiresPayment).toBe(false);
      expect(prisma.classStudent.upsert).toHaveBeenCalled();
      expect(prisma.payment.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          create: expect.objectContaining({ method: 'FREE', status: 'SUCCESS' }),
        }),
      );
    });

    it('reuses valid pending QR payment and backfills missing expiresAt', async () => {
      const { prisma, payments, service } = setup();
      prisma.course.findFirst.mockResolvedValue({
        id: 1,
        title: 'Paid',
        price: new Prisma.Decimal(200000),
        salePrice: new Prisma.Decimal(100000),
      });
      prisma.enrollment.findFirst.mockResolvedValue({
        id: 15,
        status: 'PENDING',
        payment: {
          id: 30,
          txnRef: 'PRG1234567890123abcd1234',
          method: 'QR',
          status: 'PENDING',
          amount: new Prisma.Decimal(100000),
          receivedAmount: new Prisma.Decimal(0),
          expiresAt: null,
        },
      });
      prisma.payment.update.mockResolvedValue({
        id: 30,
        txnRef: 'PRG1234567890123abcd1234',
        method: 'QR',
        status: 'PENDING',
        amount: new Prisma.Decimal(100000),
        receivedAmount: new Prisma.Decimal(0),
        expiresAt: new Date(Date.now() + 30 * 60_000),
      });

      const res = await service.create(user, { courseId: 1, method: 'QR' });

      expect(res.txnRef).toBe('PRG1234567890123abcd1234');
      expect(prisma.payment.update).toHaveBeenCalled();
      expect(payments.buildQrUrl).toHaveBeenCalled();
    });

    it('reuses and locks original method on partial payment even if expired or method changed', async () => {
      const { prisma, payments, service } = setup();
      prisma.course.findFirst.mockResolvedValue({
        id: 1,
        title: 'Paid',
        price: new Prisma.Decimal(200000),
        salePrice: null,
      });
      prisma.enrollment.findFirst.mockResolvedValue({
        id: 15,
        status: 'PENDING',
        payment: {
          id: 31,
          txnRef: 'PRG1234567890123deadbeef',
          method: 'QR',
          status: 'PENDING',
          amount: new Prisma.Decimal(150000),
          receivedAmount: new Prisma.Decimal(50000),
          expiresAt: new Date(Date.now() - 60_000),
        },
      });

      const res = await service.create(user, { courseId: 1, method: 'PAYPAL' });

      expect(res.method).toBe('QR');
      expect(res.amount.toString()).toBe('100000');
      expect(payments.vndToUsd).not.toHaveBeenCalled();
    });

    it('creates new PayPal pending payment when expired and no partial payment', async () => {
      const { prisma, payments, service } = setup();
      prisma.course.findFirst.mockResolvedValue({
        id: 1,
        title: 'Paid',
        price: new Prisma.Decimal(100000),
        salePrice: null,
      });
      prisma.enrollment.findFirst.mockResolvedValue({
        id: 15,
        status: 'PENDING',
        payment: {
          id: 31,
          txnRef: 'PRG000000000000000000000',
          method: 'QR',
          status: 'PENDING',
          amount: new Prisma.Decimal(100000),
          receivedAmount: new Prisma.Decimal(0),
          expiresAt: new Date(Date.now() - 60_000),
        },
      });
      prisma.enrollment.update.mockResolvedValue({ id: 15, status: 'PENDING' });
      prisma.payment.upsert.mockResolvedValue({
        id: 31,
        txnRef: 'PRGnew',
        method: 'PAYPAL',
        status: 'PENDING',
        amount: new Prisma.Decimal(100000),
        receivedAmount: new Prisma.Decimal(0),
      });

      const res = await service.create(user, { courseId: 1, method: 'PAYPAL' });

      expect(prisma.enrollment.update).toHaveBeenCalled();
      expect(payments.vndToUsd).toHaveBeenCalled();
      expect(res.paypal?.usdAmount).toBe('4.00');
    });
  });

  describe('list methods & getMyClass', () => {
    it('listEnrollments expires stale payments before paginating', async () => {
      const { prisma, payments, service } = setup();
      prisma.enrollment.findMany.mockResolvedValue([]);
      prisma.enrollment.count.mockResolvedValue(0);

      const res = await service.listEnrollments(5, { page: 1, limit: 10 });

      expect(payments.expireStalePayments).toHaveBeenCalledWith(5);
      expect(res).toEqual({ items: [], total: 0, page: 1, limit: 10, totalPages: 0 });
    });

    it('listMyCourses and listMyClasses return paginated records', async () => {
      const { prisma, service } = setup();
      prisma.course.findMany.mockResolvedValue([{ id: 1 }]);
      prisma.course.count.mockResolvedValue(1);
      const courses = await service.listMyCourses(5, { page: 1, limit: 10 });
      expect(courses.items).toEqual([{ id: 1 }]);

      prisma.classStudent.findMany.mockResolvedValue([{ status: 'ACTIVE', class: { id: 9, title: 'K1' } }]);
      prisma.classStudent.count.mockResolvedValue(1);
      const classes = await service.listMyClasses(5, { page: 1, limit: 10 });
      expect(classes.items).toEqual([{ id: 9, title: 'K1', memberStatus: 'ACTIVE' }]);
    });

    it('getMyClass checks active membership + active enrollment and flattens courses', async () => {
      const { prisma, service } = setup();

      prisma.classStudent.findUnique.mockResolvedValueOnce(null);
      prisma.enrollment.findFirst.mockResolvedValueOnce({ id: 1 });
      await expect(service.getMyClass(5, 2)).rejects.toThrow(ForbiddenException);

      prisma.classStudent.findUnique.mockResolvedValueOnce({ status: 'ACTIVE' });
      prisma.enrollment.findFirst.mockResolvedValueOnce(null);
      await expect(service.getMyClass(5, 2)).rejects.toThrow(ForbiddenException);

      prisma.classStudent.findUnique.mockResolvedValueOnce({ status: 'ACTIVE' });
      prisma.enrollment.findFirst.mockResolvedValueOnce({ id: 1 });
      prisma.class.findFirst.mockResolvedValueOnce(null);
      await expect(service.getMyClass(5, 2)).rejects.toThrow(NotFoundException);

      prisma.classStudent.findUnique.mockResolvedValueOnce({ status: 'ACTIVE' });
      prisma.enrollment.findFirst.mockResolvedValueOnce({ id: 1 });
      prisma.class.findFirst.mockResolvedValueOnce({
        id: 2,
        title: 'K1',
        courses: [{ course: { id: 10, title: 'JS' } }],
      });
      const res = await service.getMyClass(5, 2);
      expect(res.courses).toEqual([{ id: 10, title: 'JS' }]);
    });
  });
});
