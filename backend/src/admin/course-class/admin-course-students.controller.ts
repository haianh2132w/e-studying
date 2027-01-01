import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Ip,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { SkipAudit } from '../../common/decorators/skip-audit.decorator.js';
import type { AuthUser } from '../../common/types/auth-user.js';
import {
  AdminAddCourseStudentDto,
  AdminCourseStudentQueryDto,
} from '../dto/admin-course-student.dto.js';
import { AdminCourseStudentsService } from './admin-course-students.service.js';

@Roles('ADMIN')
@Controller('admin/course-students')
export class AdminCourseStudentsController {
  constructor(private readonly courseStudents: AdminCourseStudentsService) {}

  @Get()
  list(@Query() q: AdminCourseStudentQueryDto) {
    return this.courseStudents.list(q);
  }

  @SkipAudit()
  @Post()
  add(
    @CurrentUser() admin: AuthUser,
    @Body() dto: AdminAddCourseStudentDto,
    @Ip() ip: string,
  ) {
    return this.courseStudents.add(admin, dto, ip);
  }

  @SkipAudit()
  @HttpCode(200)
  @Delete(':enrollmentId')
  remove(
    @CurrentUser() admin: AuthUser,
    @Param('enrollmentId', ParseIntPipe) enrollmentId: number,
    @Ip() ip: string,
  ) {
    return this.courseStudents.remove(admin, enrollmentId, ip);
  }
}
