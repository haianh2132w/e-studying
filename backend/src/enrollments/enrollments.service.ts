import {
    BadRequestException,
    ConflictException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthUser } from '../common/types/auth-user.js';
import { PaginationDto } from '../common/dto/pagination.dto.js';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto.js';
import * as crypto from 'crypto';
import { PaymentsService } from '../payments/payments.service.js';
const CLASS_DETAIL_SELECT = {
    id: true,
    title: true,
    description: true,
    objectives: true,
    assessment: true,
    schedule: true,
    totalHours: true,
    thumbnailUrl: true,
    startDate: true,
    endDate: true,
    instructor: { select: { id: true, fullName: true, avatarUrl: true, bio: true } },
<<<<<<< HEAD
    syllabus: {
        orderBy: { sessionNo: 'asc' },
        select: {
            id: true,
            sessionNo: true,
            title: true,
            objective: true,
            status: true,
            recordUrl: true,
            materialUrl: true,
            assignment: true,
        },
    },
=======
    syllabus: { orderBy: { sessionNo: 'asc' }, select: { sessionNo: true, objective: true } },
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
    courses: { select: { course: { select: { id: true, title: true, thumbnailUrl: true } } } },
} satisfies Prisma.ClassSelect;

@Injectable()
export class EnrollmentsService {
    constructor(private readonly prisma: PrismaService,
        private readonly payments:PaymentsService
    ) { }

    private newTxnRef() {
        return `PRG${Date.now()}${crypto.randomBytes(4).toString('hex')}`;
    }

    //Đăng ký 
    async create(user: AuthUser, dto: CreateEnrollmentDto) {
        const { courseId, classId } = dto;
        if ((courseId && classId) || (!courseId && !classId)) {
            throw new BadRequestException('Chỉ chọn một trong hai: courseId hoặc classId');
        }

        // Giá tính ở server từ DB
        let price: Prisma.Decimal;
        if (courseId) {
            const c = await this.prisma.course.findFirst({
                where: { id: courseId, isActive: true },
                select: { price: true, salePrice: true },
            });
            if (!c) throw new NotFoundException('Không tìm thấy khóa học');
            price = c.salePrice ?? c.price;
        } else {
            const c = await this.prisma.class.findFirst({
                where: { id: classId, isActive: true },
                select: { price: true, salePrice: true, endDate: true },
            });
            if (!c) throw new NotFoundException('Không tìm thấy lớp học');
            if (c.endDate < new Date()) throw new BadRequestException('Lớp học đã kết thúc');
            price = c.salePrice ?? c.price;
        }

        const existing = await this.prisma.enrollment.findFirst({
            where: { userId: user.id, ...(courseId ? { courseId } : { classId }) },
<<<<<<< HEAD
            include: { payment: true },
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
        });
        if (existing?.status === 'ACTIVE') throw new ConflictException('Bạn đã đăng ký rồi');

        const isFree = price.lte(0);
<<<<<<< HEAD
        const requestedMethod = dto.method === 'PAYPAL' ? 'PAYPAL' : 'QR';
        const now = new Date();
        const ppConfig = this.payments.getPayPalConfig();

        // Nếu đơn có phí đang PENDING và mã QR cũ vẫn còn hiệu lực (hoặc đã nhận 1 phần tiền),
        // tái sử dụng nguyên txnRef cũ để không vô hiệu hóa QR học viên đã mở/quét trước đó.
        if (
            !isFree &&
            existing?.status === 'PENDING' &&
            existing.payment?.status === 'PENDING'
        ) {
            const existingPayment = existing.payment;
            const hasPartialPayment = existingPayment.receivedAmount.gt(0);
            const notExpired = !existingPayment.expiresAt || existingPayment.expiresAt > now;
            const samePrice = existingPayment.amount.equals(price);
            const sameMethod = existingPayment.method === requestedMethod;

            if (hasPartialPayment || (notExpired && samePrice && sameMethod)) {
                const effectiveMethod = hasPartialPayment ? existingPayment.method : requestedMethod;
                const expiresAt = existingPayment.expiresAt ?? this.payments.getExpireAt();
                if (!existingPayment.expiresAt) {
                    await this.prisma.payment.update({
                        where: { id: existingPayment.id },
                        data: { expiresAt },
                    });
                }
                const remaining = existingPayment.amount.gt(existingPayment.receivedAmount)
                    ? existingPayment.amount.sub(existingPayment.receivedAmount)
                    : new Prisma.Decimal(0);
                const usd = effectiveMethod === 'PAYPAL' ? this.payments.vndToUsd(remaining) : null;
                return {
                    enrollmentId: existing.id,
                    status: existing.status,
                    requiresPayment: true,
                    method: effectiveMethod,
                    amount: remaining,
                    totalAmount: existingPayment.amount,
                    receivedAmount: existingPayment.receivedAmount,
                    txnRef: existingPayment.txnRef,
                    expiresAt,
                    qrUrl: effectiveMethod === 'QR' ? this.payments.buildQrUrl(remaining, existingPayment.txnRef) : null,
                    bankInfo: effectiveMethod === 'QR' ? this.payments.getBankInfo() : null,
                    paypal: effectiveMethod === 'PAYPAL'
                        ? {
                            configured: ppConfig.configured,
                            mode: ppConfig.mode,
                            usdAmount: usd!.usdAmount,
                            exchangeRate: usd!.exchangeRate,
                        }
                        : null,
                };
            }
        }

        return this.prisma.$transaction(async (tx) => {
            // Dùng lại dòng cũ (PENDING đã hết hạn/đổi giá/đổi phương thức hoặc CANCELLED) vì @@unique không cho tạo dòng thứ hai
=======

        return this.prisma.$transaction(async (tx) => {
            // Dùng lại dòng cũ (PENDING/CANCELLED) vì @@unique không cho tạo dòng thứ hai
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            const enrollment = existing
                ? await tx.enrollment.update({
                    where: { id: existing.id },
                    data: { status: isFree ? 'ACTIVE' : 'PENDING', pricePaid: 0 },
                })
                : await tx.enrollment.create({
                    data: {
                        userId: user.id,
                        courseId,
                        classId,
                        status: isFree ? 'ACTIVE' : 'PENDING',
                    },
                });

<<<<<<< HEAD
            // Sinh mã giao dịch mới khi tạo đơn mới hoặc tạo lại đơn đã hết hạn / bị hủy / đổi phương thức
            const txnRef = this.newTxnRef();
            const method = isFree ? 'FREE' : requestedMethod;
            const status = isFree ? 'SUCCESS' : 'PENDING';
            const paidAt = isFree ? now : null;
            const expiresAt = isFree ? null : this.payments.getExpireAt();
            await tx.payment.upsert({
                where: { enrollmentId: enrollment.id },
                update: {
                    method,
                    amount: price,
                    receivedAmount: isFree ? price : 0,
                    status,
                    txnRef,
                    gatewayTxnNo: null,
                    paidAt,
                    expiresAt,
                },
                create: {
                    enrollmentId: enrollment.id,
                    method,
                    amount: price,
                    receivedAmount: isFree ? price : 0,
                    status,
                    txnRef,
                    paidAt,
                    expiresAt,
                },
=======
            // Mỗi lần đăng ký (hoặc thử thanh toán lại) có mã giao dịch mới
            const txnRef = this.newTxnRef();
            const method = isFree ? 'FREE' : 'QR';
            const status = isFree ? 'SUCCESS' : 'PENDING';
            const paidAt = isFree ? new Date() : null;
            await tx.payment.upsert({
                where: { enrollmentId: enrollment.id },
                update: { method, amount: price, status, txnRef, paidAt },
                create: { enrollmentId: enrollment.id, method, amount: price, status, txnRef, paidAt },
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            });

            // Lớp miễn phí: vào danh sách học viên ngay
            if (isFree && classId) {
                await tx.classStudent.upsert({
                    where: { classId_userId: { classId, userId: user.id } },
                    update: { status: 'ACTIVE' },
                    create: { classId, userId: user.id, status: 'ACTIVE' },
                });
            }

<<<<<<< HEAD
            const usd = !isFree && method === 'PAYPAL' ? this.payments.vndToUsd(price) : null;
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            return {
                enrollmentId: enrollment.id,
                status: enrollment.status,
                requiresPayment: !isFree,
<<<<<<< HEAD
                method,
                amount: price,
                totalAmount: price,
                receivedAmount: isFree ? price : new Prisma.Decimal(0),
                txnRef,
                expiresAt,
                qrUrl: !isFree && method === 'QR' ? this.payments.buildQrUrl(price, txnRef) : null,
                bankInfo: !isFree && method === 'QR' ? this.payments.getBankInfo() : null,
                paypal: !isFree && method === 'PAYPAL'
                    ? {
                        configured: ppConfig.configured,
                        mode: ppConfig.mode,
                        usdAmount: usd!.usdAmount,
                        exchangeRate: usd!.exchangeRate,
                    }
                    : null,
=======
                amount: price,
                txnRef,
                qrUrl:isFree?null:this.payments.buildQrUrl(price,txnRef)
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
            };
        });
    }

    // Lịch sử đăng ký 
    async listEnrollments(userId: number, { page, limit }: PaginationDto) {
<<<<<<< HEAD
        await this.payments.expireStalePayments(userId);
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
        const where = { userId };
        const [items, total] = await this.prisma.$transaction([
            this.prisma.enrollment.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { enrolledAt: 'desc' },
                select: {
                    id: true,
                    status: true,
                    pricePaid: true,
                    enrolledAt: true,
                    course: { select: { id: true, title: true, thumbnailUrl: true } },
                    class: { select: { id: true, title: true, thumbnailUrl: true, startDate: true, endDate: true } },
<<<<<<< HEAD
                    payment: {
                        select: {
                            method: true,
                            status: true,
                            txnRef: true,
                            amount: true,
                            receivedAmount: true,
                            expiresAt: true,
                            paidAt: true,
                        },
                    },
=======
                    payment: { select: { method: true, status: true, paidAt: true } },
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
                },
            }),
            this.prisma.enrollment.count({ where }),
        ]);
        return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
    }

    // Khóa học của tôi 
    async listMyCourses(userId: number, { page, limit }: PaginationDto) {
        const where: Prisma.CourseWhereInput = {
            isActive: true,
            OR: [
                { enrollments: { some: { userId, status: 'ACTIVE' } } },
                {
                    classCourses: {
                        some: {
                            class: {
                                isActive: true,
                                students: { some: { userId, status: 'ACTIVE' } },
                                enrollments: { some: { userId, status: 'ACTIVE' } },
                            },
                        },
                    },
                },
            ],
        };
        const [items, total] = await this.prisma.$transaction([
            this.prisma.course.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { title: 'asc' },
                select: {
                    id: true,
                    title: true,
                    thumbnailUrl: true,
                    durationHours: true,
                    category: { select: { id: true, name: true } },
                    instructor: { select: { id: true, fullName: true, avatarUrl: true } },
                },
            }),
            this.prisma.course.count({ where }),
        ]);
        return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
    }

    //  Lớp học của tôi
    async listMyClasses(userId: number, { page, limit }: PaginationDto) {
<<<<<<< HEAD
        const where: Prisma.ClassStudentWhereInput = {
            userId,
            status: 'ACTIVE',
            class: {
                isActive: true,
                enrollments: { some: { userId, status: 'ACTIVE' } },
            },
        };
=======
        const where = { userId, class: { isActive: true } };
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
        const [rows, total] = await this.prisma.$transaction([
            this.prisma.classStudent.findMany({
                where,
                skip: (page - 1) * limit,
                take: limit,
                orderBy: { class: { startDate: 'desc' } },
                select: {
                    status: true,
                    class: {
                        select: {
                            id: true,
                            title: true,
                            thumbnailUrl: true,
                            schedule: true,
                            startDate: true,
                            endDate: true,
                            instructor: { select: { id: true, fullName: true } },
                        },
                    },
                },
            }),
            this.prisma.classStudent.count({ where }),
        ]);
        const items = rows.map((r) => ({ ...r.class, memberStatus: r.status }));
        return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
    }

    //  Chi tiết lớp đã tham gia 
    async getMyClass(userId: number, classId: number) {
        const [member,activeEnrollment]=await Promise.all([
            this.prisma.classStudent.findUnique({
                where:{
                    classId_userId:{
                        classId,userId
                    }
                },
                select:{status:true},
            }),
            this.prisma.enrollment.findFirst({
                where:{userId,classId,status:'ACTIVE'},
                select:{id:true},
            }),
        ]);
        if (!member || member.status !== 'ACTIVE'||!activeEnrollment) {
            throw new ForbiddenException('Bạn không phải học viên của lớp này');
        }
        const cls = await this.prisma.class.findFirst({
            where: { id: classId, isActive: true },
            select: CLASS_DETAIL_SELECT,
        });
        if (!cls) throw new NotFoundException('Không tìm thấy lớp học');

        const { courses, ...rest } = cls;
        return { ...rest, courses: courses.map((c) => c.course) };
    }
}