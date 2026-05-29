import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Assessment } from './assessment.entity';
import { IsString, IsOptional, IsInt, Min, Max, IsBoolean, IsIn } from 'class-validator';

export class CreateAssessmentDto {
  @IsString() cycleId: string;
  @IsString() employeeId: string;
  @IsOptional() @IsInt() @Min(1) @Max(5) performanceRating?: number;
  @IsOptional() @IsInt() @Min(1) @Max(5) potentialRating?: number;
  @IsOptional() @IsInt() @Min(1) @Max(5) leadershipRating?: number;
  @IsOptional() @IsInt() @Min(1) @Max(5) valuesAlignmentRating?: number;
  @IsOptional() @IsInt() @Min(1) @Max(5) learningAgilityRating?: number;
  @IsOptional() @IsIn(['low', 'medium', 'high']) retentionRisk?: string;
  @IsOptional() @IsBoolean() mobilityFlag?: boolean;
  @IsOptional() @IsString() strengthsComments?: string;
  @IsOptional() @IsString() developmentComments?: string;
  @IsOptional() @IsString() overallComments?: string;
}

export class CalibrationDto {
  @IsOptional() @IsInt() @Min(-2) @Max(2) calibrationAdjustment?: number;
  @IsOptional() @IsString() calibrationNotes?: string;
}

@Injectable()
export class AssessmentsService {
  constructor(@InjectRepository(Assessment) private repo: Repository<Assessment>) {}

  findByCycle(cycleId: string): Promise<Assessment[]> {
    return this.repo.find({
      where: { cycleId },
      relations: ['employee', 'reviewer', 'employee.organization'],
    });
  }

  findByReviewer(reviewerId: string, cycleId?: string): Promise<Assessment[]> {
    const where: Record<string, string> = { reviewerId };
    if (cycleId) where.cycleId = cycleId;
    return this.repo.find({
      where,
      relations: ['employee', 'cycle'],
    });
  }

  async findOne(id: string): Promise<Assessment> {
    const a = await this.repo.findOne({
      where: { id },
      relations: ['employee', 'reviewer', 'cycle'],
    });
    if (!a) throw new NotFoundException(`Assessment ${id} not found`);
    return a;
  }

  async create(dto: CreateAssessmentDto, reviewerId: string): Promise<Assessment> {
    const assessment = this.repo.create({ ...dto, reviewerId, isDraft: true });
    return this.repo.save(assessment);
  }

  async update(id: string, dto: Partial<CreateAssessmentDto>): Promise<Assessment> {
    const a = await this.findOne(id);
    if (a.locked) throw new ForbiddenException('Assessment is locked and cannot be edited');
    await this.repo.update(id, dto);
    return this.findOne(id);
  }

  async submit(id: string): Promise<Assessment> {
    const a = await this.findOne(id);
    if (a.locked) throw new ForbiddenException('Assessment is locked');
    await this.repo.update(id, { isDraft: false, submittedAt: new Date() });
    return this.findOne(id);
  }

  async calibrate(id: string, dto: CalibrationDto, calibratedById: string): Promise<Assessment> {
    const a = await this.findOne(id);
    if (a.locked) throw new ForbiddenException('Assessment is locked');
    await this.repo.update(id, {
      ...dto,
      calibratedBy: calibratedById,
      calibratedAt: new Date(),
    });
    return this.findOne(id);
  }

  async lock(id: string): Promise<Assessment> {
    await this.repo.update(id, { locked: true, lockedAt: new Date() });
    return this.findOne(id);
  }

  async getNineBoxData(cycleId: string) {
    const assessments = await this.repo.find({
      where: { cycleId, isDraft: false },
      relations: ['employee'],
    });

    return assessments
      .filter((a) => a.performanceRating && a.potentialRating)
      .map((a) => ({
        employeeId: a.employeeId,
        employeeName: `${a.employee.firstName} ${a.employee.lastName}`,
        jobTitle: a.employee.jobTitle,
        performanceRating: a.performanceRating + (a.calibrationAdjustment ?? 0),
        potentialRating: a.potentialRating,
        retentionRisk: a.retentionRisk,
        mobilityFlag: a.mobilityFlag,
      }));
  }
}
