import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReviewCycle, CycleStatus } from './review-cycle.entity';
import { IsString, IsOptional, IsDateString } from 'class-validator';

export class CreateReviewCycleDto {
  @IsString() name: string;
  @IsOptional() @IsString() description?: string;
  @IsString() organizationId: string;
  @IsDateString() startDate: string;
  @IsDateString() endDate: string;
  @IsOptional() @IsDateString() calibrationDate?: string;
  @IsOptional() @IsDateString() approvalDeadline?: string;
  @IsOptional() @IsString() facilitatorId?: string;
}

const STATUS_TRANSITIONS: Record<CycleStatus, CycleStatus[]> = {
  [CycleStatus.DRAFT]: [CycleStatus.PLANNING],
  [CycleStatus.PLANNING]: [CycleStatus.REVIEWER_ASSIGNMENT, CycleStatus.DRAFT],
  [CycleStatus.REVIEWER_ASSIGNMENT]: [CycleStatus.IN_PROGRESS, CycleStatus.PLANNING],
  [CycleStatus.IN_PROGRESS]: [CycleStatus.CALIBRATION],
  [CycleStatus.CALIBRATION]: [CycleStatus.AWAITING_APPROVAL, CycleStatus.IN_PROGRESS],
  [CycleStatus.AWAITING_APPROVAL]: [CycleStatus.FINALIZED, CycleStatus.CALIBRATION],
  [CycleStatus.FINALIZED]: [CycleStatus.COMPLETED],
  [CycleStatus.COMPLETED]: [CycleStatus.ARCHIVED],
  [CycleStatus.ARCHIVED]: [],
};

@Injectable()
export class ReviewCyclesService {
  constructor(@InjectRepository(ReviewCycle) private repo: Repository<ReviewCycle>) {}

  findAll(organizationId?: string): Promise<ReviewCycle[]> {
    const where = organizationId ? { organizationId } : {};
    return this.repo.find({
      where,
      relations: ['organization', 'facilitator'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<ReviewCycle> {
    const cycle = await this.repo.findOne({
      where: { id },
      relations: ['organization', 'facilitator', 'creator'],
    });
    if (!cycle) throw new NotFoundException(`Review cycle ${id} not found`);
    return cycle;
  }

  async create(dto: CreateReviewCycleDto, userId: string): Promise<ReviewCycle> {
    const cycle = this.repo.create({ ...dto, createdBy: userId });
    return this.repo.save(cycle);
  }

  async update(id: string, dto: Partial<CreateReviewCycleDto>): Promise<ReviewCycle> {
    await this.findOne(id);
    await this.repo.update(id, dto);
    return this.findOne(id);
  }

  async transition(id: string, newStatus: CycleStatus): Promise<ReviewCycle> {
    const cycle = await this.findOne(id);
    const allowed = STATUS_TRANSITIONS[cycle.status];
    if (!allowed.includes(newStatus)) {
      throw new BadRequestException(
        `Cannot transition from ${cycle.status} to ${newStatus}`,
      );
    }
    await this.repo.update(id, { status: newStatus });
    return this.findOne(id);
  }
}
