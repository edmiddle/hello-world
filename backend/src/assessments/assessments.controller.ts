import { Controller, Get, Post, Put, Param, Body, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../common/types/user-role.enum';
import { User } from '../auth/user.entity';
import { AssessmentsService, CreateAssessmentDto, CalibrationDto } from './assessments.service';

@Controller('assessments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AssessmentsController {
  constructor(private service: AssessmentsService) {}

  @Get()
  findAll(
    @Query('cycleId') cycleId?: string,
    @Query('reviewerId') reviewerId?: string,
  ) {
    if (cycleId) return this.service.findByCycle(cycleId);
    if (reviewerId) return this.service.findByReviewer(reviewerId);
    return [];
  }

  @Get('nine-box')
  getNineBox(@Query('cycleId') cycleId: string) {
    return this.service.getNineBoxData(cycleId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  @Roles(UserRole.SYSTEM_ADMIN, UserRole.HRBP, UserRole.REVIEWER, UserRole.FACILITATOR)
  create(@Body() dto: CreateAssessmentDto, @CurrentUser() user: User) {
    return this.service.create(dto, user.id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: Partial<CreateAssessmentDto>) {
    return this.service.update(id, dto);
  }

  @Post(':id/submit')
  submit(@Param('id') id: string) {
    return this.service.submit(id);
  }

  @Post(':id/calibrate')
  @Roles(UserRole.SYSTEM_ADMIN, UserRole.HRBP, UserRole.FACILITATOR)
  calibrate(@Param('id') id: string, @Body() dto: CalibrationDto, @CurrentUser() user: User) {
    return this.service.calibrate(id, dto, user.id);
  }

  @Post(':id/lock')
  @Roles(UserRole.SYSTEM_ADMIN, UserRole.HRBP, UserRole.FACILITATOR)
  lock(@Param('id') id: string) {
    return this.service.lock(id);
  }
}
