import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import {
  AdminAddCourseStudentDto,
  AdminCourseStudentQueryDto,
  COURSE_STUDENT_STATUS_FILTERS,
} from './admin-course-student.dto.js';

describe('admin-course-student.dto', () => {
  describe('AdminCourseStudentQueryDto', () => {
    it('coerces courseId and accepts valid status filters', async () => {
      for (const status of COURSE_STUDENT_STATUS_FILTERS) {
        const dto = plainToInstance(AdminCourseStudentQueryDto, {
          q: 'alice',
          courseId: '7',
          status,
        });
        expect(dto.courseId).toBe(7);
        expect(await validate(dto)).toHaveLength(0);
      }
    });

    it('rejects invalid status or courseId < 1', async () => {
      const badStatus = plainToInstance(AdminCourseStudentQueryDto, { status: 'INVALID' });
      expect(await validate(badStatus)).toHaveLength(1);

      const badCourse = plainToInstance(AdminCourseStudentQueryDto, { courseId: '0' });
      expect(await validate(badCourse)).toHaveLength(1);
    });
  });

  describe('AdminAddCourseStudentDto', () => {
    it('requires valid courseId and trims emailOrUsername', async () => {
      const dto = plainToInstance(AdminAddCourseStudentDto, {
        courseId: '3',
        userId: '12',
        emailOrUsername: '  alice@x.com  ',
      });
      expect(dto.courseId).toBe(3);
      expect(dto.userId).toBe(12);
      expect(dto.emailOrUsername).toBe('alice@x.com');
      expect(await validate(dto)).toHaveLength(0);
    });

    it('rejects missing/invalid courseId, userId < 1, or too-short emailOrUsername', async () => {
      const badCourse = plainToInstance(AdminAddCourseStudentDto, { courseId: 0 });
      expect(await validate(badCourse)).toHaveLength(1);

      const badUser = plainToInstance(AdminAddCourseStudentDto, { courseId: 1, userId: 0 });
      expect(await validate(badUser)).toHaveLength(1);

      const badKey = plainToInstance(AdminAddCourseStudentDto, {
        courseId: 1,
        emailOrUsername: 'a',
      });
      expect(await validate(badKey)).toHaveLength(1);
    });
  });
});
