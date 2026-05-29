import { Controller, Get, Post, Put, Param, Body, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../common/types/user-role.enum';
import { User } from '../auth/user.entity';
import { ReviewCyclesService, CreateReviewCycleDto } from './review-cycles.service';
import { CycleStatus } from './review-cycle.entity';
import { IsEnum } from 'class-validator';

class TransitionDto {
  @IsEnum(CycleStatus)
  status: CycleStatus;
}

@Controller('review-cycles')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReviewCyclesController {
  constructor(private service: ReviewCyclesService) {}

  @Get()
  findAll(@Query('organizationId') organizationId?: string) {
    return this.service.findAll(organizationId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  @Roles(UserRole.SYSTEM_ADMIN, UserRole.HRBP)
  create(@Body() dto: CreateReviewCycleDto, @CurrentUser() user: User) {
    return this.service.create(dto, user.id);
  }

  @Put(':id')
  @Roles(UserRole.SYSTEM_ADMIN, UserRole.HRBP)
  update(@Param('id') id: string, @Body() dto: Partial<CreateReviewCycleDto>) {
    return this.service.update(id, dto);
  }

  @Post(':id/transition')
  @Roles(UserRole.SYSTEM_ADMIN, UserRole.HRBP, UserRole.FACILITATOR)
  transition(@Param('id') id: string, @Body() dto: TransitionDto) {
    return this.service.transition(id, dto.status);
  }
}
