import { Entity, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { BaseEntity } from '../common/entities/base.entity';
import { Organization } from '../organizations/organization.entity';
import { Employee } from '../employees/employee.entity';
import { User } from '../auth/user.entity';
import { ReviewCycle } from '../review-cycles/review-cycle.entity';

export enum ReadinessCategory {
  READY_NOW = 'ready_now',
  ONE_TO_TWO_YEARS = 'one_to_two_years',
  THREE_TO_FIVE_YEARS = 'three_to_five_years',
}

@Entity('succession_plans')
export class SuccessionPlan extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: string;

  @ManyToOne(() => Organization)
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @Column({ name: 'cycle_id', nullable: true })
  cycleId: string;

  @ManyToOne(() => ReviewCycle, { nullable: true })
  @JoinColumn({ name: 'cycle_id' })
  cycle: ReviewCycle;

  @Column({ name: 'target_employee_id' })
  targetEmployeeId: string;

  @ManyToOne(() => Employee)
  @JoinColumn({ name: 'target_employee_id' })
  targetEmployee: Employee;

  @Column({ name: 'target_role_title' })
  targetRoleTitle: string;

  @Column({ name: 'is_critical', default: true })
  isCritical: boolean;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ name: 'created_by' })
  createdBy: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by' })
  creator: User;

  @OneToMany(() => SuccessorSlate, (s) => s.successionPlan, { cascade: true })
  successorSlates: SuccessorSlate[];
}

@Entity('successor_slates')
export class SuccessorSlate extends BaseEntity {
  @Column({ name: 'succession_plan_id' })
  successionPlanId: string;

  @ManyToOne(() => SuccessionPlan, (sp) => sp.successorSlates)
  @JoinColumn({ name: 'succession_plan_id' })
  successionPlan: SuccessionPlan;

  @Column({ name: 'candidate_employee_id' })
  candidateEmployeeId: string;

  @ManyToOne(() => Employee)
  @JoinColumn({ name: 'candidate_employee_id' })
  candidate: Employee;

  @Column({ type: 'enum', enum: ReadinessCategory })
  readiness: ReadinessCategory;

  @Column({ type: 'smallint', default: 1 })
  rank: number;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ name: 'is_emergency_successor', default: false })
  isEmergencySuccessor: boolean;
}
