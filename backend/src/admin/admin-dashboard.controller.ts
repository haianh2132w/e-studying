import { Controller, Get, Query } from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator.js';
import { AdminDashboardService } from './admin-dashboard.service.js';
import { AdminRevenueQueryDto } from './dto/admin-revenue.dto.js';

@Roles('ADMIN')
@Controller('admin')
export class AdminDashboardController {
  constructor(private readonly dashboard: AdminDashboardService) {}

  @Get('dashboard')
  getDashboard() {
    return this.dashboard.getDashboard();
  }

  @Get('revenue')
  getRevenue(@Query() query: AdminRevenueQueryDto) {
    return this.dashboard.getRevenue(query.year, query.month);
  }
}
