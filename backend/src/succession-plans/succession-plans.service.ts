import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SuccessionPlan, SuccessorSlate, ReadinessCategory } from './succession-plan.entity';
import {
  IsString, IsOptional, IsBoolean, IsEnum, IsInt, Min, Max, IsArray, ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class SuccessorSlateDto {
  @IsString() candidateEmployeeId: string;
  @IsEnum(ReadinessCategory) readiness: ReadinessCategory;
  @IsInt() @Min(1) @Max(10) rank: number;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsBoolean() isEmergencySuccessor?: boolean;
}

export class CreateSuccessionPlanDto {
  @IsString() organizationId: string;
  @IsOptional() @IsString() cycleId?: string;
  @IsString() targetEmployeeId: string;
  @IsString() targetRoleTitle: string;
  @IsOptional() @IsBoolean() isCritical?: boolean;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => SuccessorSlateDto)
  successorSlates?: SuccessorSlateDto[];
}

@Injectable()
export class SuccessionPlansService {
  constructor(
    @InjectRepository(SuccessionPlan) private repo: Repository<SuccessionPlan>,
    @InjectRepository(SuccessorSlate) private slateRepo: Repository<SuccessorSlate>,
  ) {}

  findAll(organizationId?: string): Promise<SuccessionPlan[]> {
    const where = organizationId ? { organizationId } : {};
    return this.repo.find({
      where,
      relations: ['targetEmployee', 'organization', 'successorSlates', 'successorSlates.candidate'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<SuccessionPlan> {
    const plan = await this.repo.findOne({
      where: { id },
      relations: [
        'targetEmployee',
        'organization',
        'cycle',
        'successorSlates',
        'successorSlates.candidate',
        'successorSlates.candidate.organization',
      ],
    });
    if (!plan) throw new NotFoundException(`Succession plan ${id} not found`);
    return plan;
  }

  async create(dto: CreateSuccessionPlanDto, userId: string): Promise<SuccessionPlan> {
    const { successorSlates, ...planData } = dto;
    const plan = this.repo.create({ ...planData, createdBy: userId });
    const saved = await this.repo.save(plan);

    if (successorSlates?.length) {
      const slates = successorSlates.map((s) =>
        this.slateRepo.create({ ...s, successionPlanId: saved.id }),
      );
      await this.slateRepo.save(slates);
    }
    return this.findOne(saved.id);
  }

  async update(id: string, dto: Partial<CreateSuccessionPlanDto>): Promise<SuccessionPlan> {
    await this.findOne(id);
    const { successorSlates, ...planData } = dto;
    if (Object.keys(planData).length) {
      await this.repo.update(id, planData);
    }
    if (successorSlates) {
      await this.slateRepo.delete({ successionPlanId: id });
      const slates = successorSlates.map((s) =>
        this.slateRepo.create({ ...s, successionPlanId: id }),
      );
      await this.slateRepo.save(slates);
    }
    return this.findOne(id);
  }

  async getBenchStrength(organizationId?: string) {
    const plans = await this.findAll(organizationId);
    const stats = {
      totalCriticalRoles: 0,
      coveredRoles: 0,
      readyNowCount: 0,
      oneToTwoYearsCount: 0,
      threeToFiveYearsCount: 0,
      emergencySuccessors: 0,
      coverageByReadiness: {} as Record<string, number>,
    };

    for (const plan of plans) {
      if (plan.isCritical) {
        stats.totalCriticalRoles++;
        if (plan.successorSlates.length > 0) stats.coveredRoles++;
        for (const slate of plan.successorSlates) {
          if (slate.readiness === ReadinessCategory.READY_NOW) stats.readyNowCount++;
          else if (slate.readiness === ReadinessCategory.ONE_TO_TWO_YEARS) stats.oneToTwoYearsCount++;
          else if (slate.readiness === ReadinessCategory.THREE_TO_FIVE_YEARS) stats.threeToFiveYearsCount++;
          if (slate.isEmergencySuccessor) stats.emergencySuccessors++;
        }
      }
    }

    stats.coverageByReadiness = {
      ready_now: stats.readyNowCount,
      one_to_two_years: stats.oneToTwoYearsCount,
      three_to_five_years: stats.threeToFiveYearsCount,
    };

    return {
      ...stats,
      coverageRate: stats.totalCriticalRoles > 0
        ? Math.round((stats.coveredRoles / stats.totalCriticalRoles) * 100)
        : 0,
    };
  }
}
