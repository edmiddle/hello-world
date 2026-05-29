import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../common/entities/base.entity';
import { ReviewCycle } from '../review-cycles/review-cycle.entity';
import { Employee } from '../employees/employee.entity';
import { User } from '../auth/user.entity';

@Entity('assessments')
export class Assessment extends BaseEntity {
  @Column({ name: 'cycle_id' })
  cycleId: string;

  @ManyToOne(() => ReviewCycle)
  @JoinColumn({ name: 'cycle_id' })
  cycle: ReviewCycle;

  @Column({ name: 'employee_id' })
  employeeId: string;

  @ManyToOne(() => Employee)
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;

  @Column({ name: 'reviewer_id' })
  reviewerId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'reviewer_id' })
  reviewer: User;

  @Column({ name: 'performance_rating', type: 'smallint', nullable: true })
  performanceRating: number;

  @Column({ name: 'potential_rating', type: 'smallint', nullable: true })
  potentialRating: number;

  @Column({ name: 'leadership_rating', type: 'smallint', nullable: true })
  leadershipRating: number;

  @Column({ name: 'values_alignment_rating', type: 'smallint', nullable: true })
  valuesAlignmentRating: number;

  @Column({ name: 'learning_agility_rating', type: 'smallint', nullable: true })
  learningAgilityRating: number;

  @Column({ name: 'retention_risk', nullable: true })
  retentionRisk: 'low' | 'medium' | 'high';

  @Column({ name: 'mobility_flag', default: false })
  mobilityFlag: boolean;

  @Column({ name: 'strengths_comments', type: 'text', nullable: true })
  strengthsComments: string;

  @Column({ name: 'development_comments', type: 'text', nullable: true })
  developmentComments: string;

  @Column({ name: 'overall_comments', type: 'text', nullable: true })
  overallComments: string;

  @Column({ name: 'calibration_adjustment', type: 'smallint', default: 0 })
  calibrationAdjustment: number;

  @Column({ name: 'calibration_notes', type: 'text', nullable: true })
  calibrationNotes: string;

  @Column({ name: 'calibrated_by', nullable: true })
  calibratedBy: string;

  @Column({ name: 'calibrated_at', nullable: true })
  calibratedAt: Date;

  @Column({ name: 'is_draft', default: true })
  isDraft: boolean;

  @Column({ name: 'submitted_at', nullable: true })
  submittedAt: Date;

  @Column({ default: false })
  locked: boolean;

  @Column({ name: 'locked_at', nullable: true })
  lockedAt: Date;
}
