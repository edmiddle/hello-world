import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReviewCycle } from './review-cycle.entity';
import { ReviewCyclesController } from './review-cycles.controller';
import { ReviewCyclesService } from './review-cycles.service';

@Module({
  imports: [TypeOrmModule.forFeature([ReviewCycle])],
  controllers: [ReviewCyclesController],
  providers: [ReviewCyclesService],
  exports: [ReviewCyclesService, TypeOrmModule],
})
export class ReviewCyclesModule {}
