import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../common/entities/base.entity';
import { Organization } from '../organizations/organization.entity';
import { User } from '../auth/user.entity';

export enum CycleStatus {
  DRAFT = 'draft',
  PLANNING = 'planning',
  REVIEWER_ASSIGNMENT = 'reviewer_assignment',
  IN_PROGRESS = 'in_progress',
  CALIBRATION = 'calibration',
  AWAITING_APPROVAL = 'awaiting_approval',
  FINALIZED = 'finalized',
  COMPLETED = 'completed',
  ARCHIVED = 'archived',
}

@Entity('review_cycles')
export class ReviewCycle extends BaseEntity {
  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ name: 'organization_id' })
  organizationId: string;

  @ManyToOne(() => Organization)
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @Column({
    type: 'enum',
    enum: CycleStatus,
    default: CycleStatus.DRAFT,
  })
  status: CycleStatus;

  @Column({ name: 'start_date', type: 'date' })
  startDate: string;

  @Column({ name: 'end_date', type: 'date' })
  endDate: string;

  @Column({ name: 'calibration_date', type: 'date', nullable: true })
  calibrationDate: string;

  @Column({ name: 'approval_deadline', type: 'date', nullable: true })
  approvalDeadline: string;

  @Column({ name: 'facilitator_id', nullable: true })
  facilitatorId: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'facilitator_id' })
  facilitator: User;

  @Column({ name: 'created_by' })
  createdBy: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by' })
  creator: User;
}
