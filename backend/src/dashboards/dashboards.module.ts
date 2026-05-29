import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Assessment } from '../assessments/assessment.entity';
import { ReviewCycle } from '../review-cycles/review-cycle.entity';
import { SuccessionPlan, SuccessorSlate } from '../succession-plans/succession-plan.entity';
import { Employee } from '../employees/employee.entity';
import { DashboardsController } from './dashboards.controller';
import { DashboardsService } from './dashboards.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Assessment, ReviewCycle, SuccessionPlan, SuccessorSlate, Employee]),
  ],
  controllers: [DashboardsController],
  providers: [DashboardsService],
})
export class DashboardsModule {}
