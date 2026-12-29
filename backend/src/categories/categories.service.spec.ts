import { CategoriesService } from './categories.service.js';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

describe('CategoriesService', () => {
  it('lists active CATEGORY settings sorted by name ascending', async () => {
    const prisma = createPrismaMock();
    const rows = [
      { id: 1, name: 'Backend', description: 'BE' },
      { id: 2, name: 'Frontend', description: 'FE' },
    ];
    prisma.setting.findMany.mockResolvedValue(rows);

    const service = new CategoriesService(prisma as any);
    const result = await service.list();

    expect(result).toEqual(rows);
    expect(prisma.setting.findMany).toHaveBeenCalledWith({
      where: { type: 'CATEGORY', isActive: true },
      select: { id: true, name: true, description: true },
      orderBy: { name: 'asc' },
    });
  });
});
