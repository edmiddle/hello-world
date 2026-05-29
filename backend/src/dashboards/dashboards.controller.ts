import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { DashboardsService } from './dashboards.service';

@Controller('dashboards')
@UseGuards(JwtAuthGuard)
export class DashboardsController {
  constructor(private service: DashboardsService) {}

  @Get('executive')
  executive(@Query('organizationId') organizationId?: string) {
    return this.service.getExecutiveDashboard(organizationId);
  }

  @Get('bench-strength')
  benchStrength(@Query('organizationId') organizationId?: string) {
    return this.service.getBenchStrengthDashboard(organizationId);
  }
}
