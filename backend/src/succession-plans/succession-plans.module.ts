import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SuccessionPlan, SuccessorSlate } from './succession-plan.entity';
import { SuccessionPlansController } from './succession-plans.controller';
import { SuccessionPlansService } from './succession-plans.service';

@Module({
  imports: [TypeOrmModule.forFeature([SuccessionPlan, SuccessorSlate])],
  controllers: [SuccessionPlansController],
  providers: [SuccessionPlansService],
  exports: [SuccessionPlansService, TypeOrmModule],
})
export class SuccessionPlansModule {}
