import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/types/user-role.enum';
import { AuditLogsService } from './audit-logs.service';

@Controller('audit-logs')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SYSTEM_ADMIN, UserRole.HRBP)
export class AuditLogsController {
  constructor(private service: AuditLogsService) {}

  @Get()
  findAll(
    @Query('entityType') entityType?: string,
    @Query('limit') limit?: number,
  ) {
    return this.service.findAll(entityType, limit);
  }
}
