import { Controller, Get, Post, Put, Param, Body, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../common/types/user-role.enum';
import { User } from '../auth/user.entity';
import { SuccessionPlansService, CreateSuccessionPlanDto } from './succession-plans.service';

@Controller('succession-plans')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SuccessionPlansController {
  constructor(private service: SuccessionPlansService) {}

  @Get()
  findAll(@Query('organizationId') organizationId?: string) {
    return this.service.findAll(organizationId);
  }

  @Get('bench-strength')
  benchStrength(@Query('organizationId') organizationId?: string) {
    return this.service.getBenchStrength(organizationId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  @Roles(UserRole.SYSTEM_ADMIN, UserRole.HRBP, UserRole.EXECUTIVE)
  create(@Body() dto: CreateSuccessionPlanDto, @CurrentUser() user: User) {
    return this.service.create(dto, user.id);
  }

  @Put(':id')
  @Roles(UserRole.SYSTEM_ADMIN, UserRole.HRBP, UserRole.EXECUTIVE)
  update(@Param('id') id: string, @Body() dto: Partial<CreateSuccessionPlanDto>) {
    return this.service.update(id, dto);
  }
}
