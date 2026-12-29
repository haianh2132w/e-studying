import { HomeService } from './home.service.js';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

describe('HomeService', () => {
  it('fetches featured courses (6), latest classes (3), and published posts (3)', async () => {
    const prisma = createPrismaMock();
    prisma.course.findMany.mockResolvedValue([{ id: 1 }]);
    prisma.class.findMany.mockResolvedValue([{ id: 2 }]);
    prisma.post.findMany.mockResolvedValue([{ id: 3 }]);

    const res = await new HomeService(prisma as any).getHome();

    expect(res).toEqual({
      featuredCourses: [{ id: 1 }],
      latestClasses: [{ id: 2 }],
      latestPosts: [{ id: 3 }],
    });
    expect(prisma.course.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { isActive: true, isFeatured: true }, take: 6 }),
    );
    expect(prisma.class.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { isActive: true }, take: 3 }),
    );
    expect(prisma.post.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { status: 'PUBLISHED' }, take: 3 }),
    );
  });
});
