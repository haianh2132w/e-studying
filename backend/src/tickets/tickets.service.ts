import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, TicketStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthUser } from '../common/types/auth-user.js';
import { toPlainText } from '../common/utils/sanitize.js';
import {
  AdminUpdateTicketDto,
  CreateTicketDto,
  ReplyTicketDto,
  TicketQueryDto,
} from './dto/ticket.dto.js';

const TICKET_LIST_SELECT = {
  id: true,
  subject: true,
  category: true,
  priority: true,
  status: true,
  description: true,
  resolutionNote: true,
  archivedAt: true,
  resolvedAt: true,
  createdAt: true,
  updatedAt: true,
  user: {
    select: {
      id: true,
      fullName: true,
      email: true,
      username: true,
      avatarUrl: true,
      role: { select: { name: true } },
    },
  },
  resolvedBy: {
    select: {
      id: true,
      fullName: true,
    },
  },
  _count: {
    select: { messages: true },
  },
} satisfies Prisma.SupportTicketSelect;

const TICKET_DETAIL_SELECT = {
  ...TICKET_LIST_SELECT,
  messages: {
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      isAdmin: true,
      content: true,
      createdAt: true,
      sender: {
        select: {
          id: true,
          fullName: true,
          avatarUrl: true,
          role: { select: { name: true } },
        },
      },
    },
  },
} satisfies Prisma.SupportTicketSelect;

@Injectable()
export class TicketsService {
  constructor(private readonly prisma: PrismaService) {}

  private cleanRequired(value: string, message: string): string {
    const cleaned = toPlainText(value);
    if (!cleaned) {
      throw new BadRequestException(message);
    }
    return cleaned;
  }

  private async getCounts(whereBase: Prisma.SupportTicketWhereInput) {
    const [groups, archived] = await Promise.all([
      this.prisma.supportTicket.groupBy({
        by: ['status'],
        where: whereBase,
        _count: { _all: true },
      }),
      this.prisma.supportTicket.count({
        where: { ...whereBase, archivedAt: { not: null } },
      }),
    ]);

    const counts: Record<'total' | 'archived' | TicketStatus, number> = {
      total: 0,
      archived,
      OPEN: 0,
      IN_PROGRESS: 0,
      RESOLVED: 0,
      CLOSED: 0,
    };

    for (const g of groups) {
      counts[g.status] = g._count._all;
      counts.total += g._count._all;
    }

    return counts;
  }

  async create(user: AuthUser, dto: CreateTicketDto) {
    const subject = this.cleanRequired(dto.subject, 'Tiêu đề ticket không được để trống');
    const description = this.cleanRequired(
      dto.description,
      'Nội dung mô tả không được để trống',
    );

    return this.prisma.supportTicket.create({
      data: {
        userId: user.id,
        subject,
        category: dto.category ?? 'OTHER',
        priority: dto.priority ?? 'MEDIUM',
        description,
      },
      select: TICKET_DETAIL_SELECT,
    });
  }

  async listMine(userId: number, query: TicketQueryDto) {
    const { page, limit, status, category, priority, q } = query;
    const keyword = q?.trim();
    const whereBase: Prisma.SupportTicketWhereInput = { userId };

    const where: Prisma.SupportTicketWhereInput = {
      ...whereBase,
      ...(status && { status }),
      ...(category && { category }),
      ...(priority && { priority }),
      ...(keyword && {
        OR: [
          { subject: { contains: keyword } },
          { description: { contains: keyword } },
        ],
      }),
    };

    const [items, total, counts] = await Promise.all([
      this.prisma.supportTicket.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { updatedAt: 'desc' },
        select: TICKET_LIST_SELECT,
      }),
      this.prisma.supportTicket.count({ where }),
      this.getCounts(whereBase),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      counts,
    };
  }

  async getMine(userId: number, id: number) {
    const ticket = await this.prisma.supportTicket.findFirst({
      where: { id, userId },
      select: TICKET_DETAIL_SELECT,
    });
    if (!ticket) throw new NotFoundException('Không tìm thấy ticket');
    return ticket;
  }

  async replyMine(user: AuthUser, id: number, dto: ReplyTicketDto) {
    const current = await this.prisma.supportTicket.findFirst({
      where: { id, userId: user.id },
      select: { id: true, status: true },
    });
    if (!current) throw new NotFoundException('Không tìm thấy ticket');
    if (current.status === 'CLOSED') {
      throw new BadRequestException('Ticket đã đóng, không thể gửi phản hồi mới');
    }

    const content = this.cleanRequired(dto.content, 'Nội dung phản hồi không được để trống');

    await this.prisma.$transaction([
      this.prisma.ticketMessage.create({
        data: {
          ticketId: id,
          senderId: user.id,
          isAdmin: false,
          content,
        },
      }),
      this.prisma.supportTicket.update({
        where: { id },
        data:
          current.status === 'RESOLVED'
            ? { status: 'OPEN', resolvedAt: null }
            : { updatedAt: new Date() },
      }),
    ]);

    return this.getMine(user.id, id);
  }

  async closeMine(user: AuthUser, id: number) {
    const current = await this.prisma.supportTicket.findFirst({
      where: { id, userId: user.id },
      select: { id: true, resolvedAt: true },
    });
    if (!current) throw new NotFoundException('Không tìm thấy ticket');

    return this.prisma.supportTicket.update({
      where: { id },
      data: {
        status: 'CLOSED',
        resolvedAt: current.resolvedAt ?? new Date(),
      },
      select: TICKET_DETAIL_SELECT,
    });
  }

  async listAll(query: TicketQueryDto) {
    const { page, limit, status, category, priority, archived, q } = query;
    const keyword = q?.trim();

    const archivedFilter: Prisma.SupportTicketWhereInput =
      archived === 'active'
        ? { archivedAt: null }
        : archived === 'archived'
          ? { archivedAt: { not: null } }
          : {};

    const where: Prisma.SupportTicketWhereInput = {
      ...archivedFilter,
      ...(status && { status }),
      ...(category && { category }),
      ...(priority && { priority }),
      ...(keyword && {
        OR: [
          { subject: { contains: keyword } },
          { description: { contains: keyword } },
          { resolutionNote: { contains: keyword } },
          { user: { fullName: { contains: keyword } } },
          { user: { email: { contains: keyword } } },
        ],
      }),
    };

    const [items, total, counts] = await Promise.all([
      this.prisma.supportTicket.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { updatedAt: 'desc' },
        select: TICKET_LIST_SELECT,
      }),
      this.prisma.supportTicket.count({ where }),
      this.getCounts({}),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      counts,
    };
  }

  async getById(id: number) {
    const ticket = await this.prisma.supportTicket.findUnique({
      where: { id },
      select: TICKET_DETAIL_SELECT,
    });
    if (!ticket) throw new NotFoundException('Không tìm thấy ticket');
    return ticket;
  }

  async adminUpdate(admin: AuthUser, id: number, dto: AdminUpdateTicketDto) {
    const current = await this.prisma.supportTicket.findUnique({
      where: { id },
      select: { id: true, status: true, resolvedAt: true, resolutionNote: true },
    });
    if (!current) throw new NotFoundException('Không tìm thấy ticket');

    const cleanedReply =
      dto.reply !== undefined ? toPlainText(dto.reply) : '';
    const hasReply = cleanedReply.length > 0;
    const cleanedResolutionNote =
      dto.resolutionNote !== undefined ? toPlainText(dto.resolutionNote) : undefined;

    let nextStatus = dto.status;
    if (!nextStatus && hasReply && current.status === 'OPEN') {
      nextStatus = 'IN_PROGRESS';
    }

    const updateData: Prisma.SupportTicketUncheckedUpdateInput = {};
    if (dto.priority !== undefined) {
      updateData.priority = dto.priority;
    }
    if (cleanedResolutionNote !== undefined) {
      updateData.resolutionNote = cleanedResolutionNote.length > 0 ? cleanedResolutionNote : null;
    }
    if (nextStatus !== undefined) {
      updateData.status = nextStatus;
      if (nextStatus === 'RESOLVED' || nextStatus === 'CLOSED') {
        updateData.resolvedById = admin.id;
        updateData.resolvedAt = current.resolvedAt ?? new Date();
        if (
          !updateData.resolutionNote &&
          !current.resolutionNote &&
          hasReply
        ) {
          updateData.resolutionNote = cleanedReply;
        }
      } else {
        updateData.resolvedAt = null;
      }
    } else if (hasReply) {
      updateData.updatedAt = new Date();
    }

    const ops: Prisma.PrismaPromise<unknown>[] = [];
    if (hasReply) {
      ops.push(
        this.prisma.ticketMessage.create({
          data: {
            ticketId: id,
            senderId: admin.id,
            isAdmin: true,
            content: cleanedReply,
          },
        }),
      );
    }
    if (Object.keys(updateData).length > 0) {
      ops.push(
        this.prisma.supportTicket.update({
          where: { id },
          data: updateData,
        }),
      );
    }

    if (ops.length > 0) {
      await this.prisma.$transaction(ops);
    }

    return this.getById(id);
  }

  async adminReply(admin: AuthUser, id: number, dto: ReplyTicketDto) {
    const content = this.cleanRequired(dto.content, 'Nội dung phản hồi không được để trống');
    return this.adminUpdate(admin, id, { reply: content });
  }

  async archive(admin: AuthUser, id: number) {
    const current = await this.prisma.supportTicket.findUnique({
      where: { id },
      select: { id: true, status: true, resolvedAt: true },
    });
    if (!current) {
      throw new NotFoundException('Không tìm thấy ticket');
    }

    const isStillOpen =
      current.status === 'OPEN' || current.status === 'IN_PROGRESS';

    const ticket = await this.prisma.supportTicket.update({
      where: { id },
      data: {
        archivedAt: new Date(),
        ...(isStillOpen
          ? {
              status: 'CLOSED',
              resolvedById: admin.id,
              resolvedAt: current.resolvedAt ?? new Date(),
            }
          : {}),
      },
      select: TICKET_DETAIL_SELECT,
    });
    return { archived: true, ticket };
  }

  async restore(id: number) {
    const current = await this.prisma.supportTicket.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!current) {
      throw new NotFoundException('Không tìm thấy ticket');
    }

    return this.prisma.supportTicket.update({
      where: { id },
      data: { archivedAt: null },
      select: TICKET_DETAIL_SELECT,
    });
  }
}
