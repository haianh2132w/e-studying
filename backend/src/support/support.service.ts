import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AuthUser } from '../common/types/auth-user.js';
import {
  AdminSupportQueryDto,
  CreateSupportRequestDto,
  HandleSupportRequestDto,
  MySupportQueryDto,
  type SupportStatusValue,
} from './dto/support-request.dto.js';

const SUPPORT_SELECT = {
  id: true,
  category: true,
  subject: true,
  description: true,
  status: true,
  adminNote: true,
  resolvedAt: true,
  createdAt: true,
  updatedAt: true,
  user: {
    select: {
      id: true,
      fullName: true,
      username: true,
      email: true,
      role: { select: { name: true } },
    },
  },
  handledBy: {
    select: {
      id: true,
      fullName: true,
      email: true,
    },
  },
} satisfies Prisma.SupportRequestSelect;

@Injectable()
export class SupportService {
  constructor(private readonly prisma: PrismaService) {}

  async create(user: AuthUser, dto: CreateSupportRequestDto) {
    return this.prisma.supportRequest.create({
      data: {
        userId: user.id,
        category: dto.category,
        subject: dto.subject.trim(),
        description: dto.description.trim(),
      },
      select: SUPPORT_SELECT,
    });
  }

  async listMine(user: AuthUser, query: MySupportQueryDto) {
    const { page, limit, status } = query;
    const where: Prisma.SupportRequestWhereInput = {
      userId: user.id,
      ...(status && { status }),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.supportRequest.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: SUPPORT_SELECT,
      }),
      this.prisma.supportRequest.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async listAdmin(query: AdminSupportQueryDto) {
    const { page, limit, q, status, category, role } = query;
    const keyword = q?.trim();

    const where: Prisma.SupportRequestWhereInput = {
      ...(status && { status }),
      ...(category && { category }),
      ...(role && { user: { role: { name: role } } }),
      ...(keyword && {
        OR: [
          { subject: { contains: keyword } },
          { description: { contains: keyword } },
          { user: { fullName: { contains: keyword } } },
          { user: { email: { contains: keyword } } },
          { user: { username: { contains: keyword } } },
        ],
      }),
    };

    const [items, total, grouped] = await this.prisma.$transaction([
      this.prisma.supportRequest.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: SUPPORT_SELECT,
      }),
      this.prisma.supportRequest.count({ where }),
      this.prisma.supportRequest.groupBy({
        by: ['status'],
        _count: { _all: true },
        orderBy: { status: 'asc' },
      }),
    ]);

    const summary: Record<'total' | SupportStatusValue, number> = {
      total: 0,
      OPEN: 0,
      IN_PROGRESS: 0,
      RESOLVED: 0,
      REJECTED: 0,
    };

    for (const row of grouped) {
      const count =
        typeof row._count === 'object' && row._count ? (row._count._all ?? 0) : 0;
      summary[row.status] = count;
      summary.total += count;
    }

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      summary,
    };
  }

  async getOneAdmin(id: number) {
    const item = await this.prisma.supportRequest.findUnique({
      where: { id },
      select: SUPPORT_SELECT,
    });
    if (!item) {
      throw new NotFoundException('Không tìm thấy yêu cầu hỗ trợ');
    }
    return item;
  }

  async handleAdmin(
    admin: AuthUser,
    id: number,
    dto: HandleSupportRequestDto,
    ip?: string,
  ) {
    const existing = await this.prisma.supportRequest.findUnique({
      where: { id },
      select: { id: true, status: true },
    });
    if (!existing) {
      throw new NotFoundException('Không tìm thấy yêu cầu hỗ trợ');
    }

    const resolvedAt =
      dto.status === 'RESOLVED' || dto.status === 'REJECTED'
        ? new Date()
        : null;

    const [updated] = await this.prisma.$transaction([
      this.prisma.supportRequest.update({
        where: { id },
        data: {
          status: dto.status,
          adminNote: dto.adminNote?.trim() || null,
          handledById: admin.id,
          resolvedAt,
        },
        select: SUPPORT_SELECT,
      }),
      this.prisma.auditLog.create({
        data: {
          userId: admin.id,
          action: 'HANDLE_SUPPORT_REQUEST',
          entity: 'SupportRequest',
          entityId: String(id),
          ip,
          metadata: {
            previousStatus: existing.status,
            nextStatus: dto.status,
          },
        },
      }),
    ]);

    return updated;
  }
}
