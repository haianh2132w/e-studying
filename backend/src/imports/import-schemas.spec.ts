import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import {
  ADMIN_ONLY_TEMPLATES,
  ClassRowDto,
  ClassStudentRowDto,
  CourseRowDto,
  QuizRowDto,
  TEMPLATES,
  UserRowDto,
} from './import-schemas.js';

describe('import-schemas', () => {
  it('exports expected template registries', () => {
    expect(Array.from(TEMPLATES.keys())).toEqual([
      'users',
      'courses',
      'classes',
      'class-students',
      'quiz',
    ]);
    expect(Array.from(ADMIN_ONLY_TEMPLATES)).toEqual(['users', 'courses', 'classes']);
  });

  it('validates UserRowDto and uppercases role', async () => {
    const valid = plainToInstance(UserRowDto, {
      email: 'a@b.com',
      username: 'user_1',
      fullName: 'Nguyen Van A',
      role: 'student',
    });
    expect(valid.role).toBe('STUDENT');
    expect(await validate(valid)).toHaveLength(0);

    const bad = plainToInstance(UserRowDto, {
      email: 'not-email',
      username: 'a!',
      fullName: '<script>x</script>',
      role: 'SUPER',
    });
    expect((await validate(bad)).length).toBeGreaterThanOrEqual(4);
  });

  it('validates CourseRowDto URL protocol, SAFE_TEXT, and price bounds', async () => {
    const valid = plainToInstance(CourseRowDto, {
      title: 'NestJS Course',
      thumbnailUrl: 'https://example.com/a.png',
      durationHours: 10,
      price: 500000,
      salePrice: 300000,
      isFeatured: true,
      category: 'Backend',
      instructorEmail: 'inst@x.com',
    });
    expect(await validate(valid)).toHaveLength(0);

    const bad = plainToInstance(CourseRowDto, {
      title: '<b>bad</b>',
      thumbnailUrl: 'javascript:alert(1)',
      price: -1,
      category: '',
      instructorEmail: 'bad',
    });
    expect((await validate(bad)).length).toBeGreaterThanOrEqual(4);
  });

  it('validates ClassRowDto date strings', async () => {
    const valid = plainToInstance(ClassRowDto, {
      title: 'Cohort 1',
      price: 1000000,
      startDate: '2026-06-01',
      endDate: '2026-08-01',
      category: 'Backend',
      instructorEmail: 'inst@x.com',
    });
    expect(await validate(valid)).toHaveLength(0);

    const bad = plainToInstance(ClassRowDto, {
      title: 'Cohort 1',
      price: 1000000,
      startDate: 'not-a-date',
      endDate: '2026-08-01',
      category: 'Backend',
      instructorEmail: 'inst@x.com',
    });
    expect(await validate(bad)).toHaveLength(1);
  });

  it('validates ClassStudentRowDto and QuizRowDto (uppercasing correct)', async () => {
    expect(await validate(plainToInstance(ClassStudentRowDto, { emailOrUsername: 'abc' }))).toHaveLength(0);
    expect(await validate(plainToInstance(ClassStudentRowDto, { emailOrUsername: 'ab' }))).toHaveLength(1);

    const quiz = plainToInstance(QuizRowDto, {
      question: '1+1=?',
      answerA: '1',
      answerB: '2',
      correct: 'b',
    });
    expect(quiz.correct).toBe('B');
    expect(await validate(quiz)).toHaveLength(0);
  });
});
