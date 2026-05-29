import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../common/entities/base.entity';
import { Organization } from '../organizations/organization.entity';

@Entity('employees')
export class Employee extends BaseEntity {
  @Column({ name: 'employee_number', unique: true })
  employeeNumber: string;

  @Column({ name: 'first_name' })
  firstName: string;

  @Column({ name: 'last_name' })
  lastName: string;

  @Column({ unique: true })
  email: string;

  @Column({ name: 'job_title' })
  jobTitle: string;

  @Column({ name: 'job_family' })
  jobFamily: string;

  @Column({ name: 'job_level', nullable: true })
  jobLevel: string;

  @Column({ name: 'organization_id' })
  organizationId: string;

  @ManyToOne(() => Organization)
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @Column({ name: 'manager_id', nullable: true })
  managerId: string;

  @ManyToOne(() => Employee, { nullable: true })
  @JoinColumn({ name: 'manager_id' })
  manager: Employee;

  @Column({ name: 'user_id', nullable: true })
  userId: string;

  @Column({ name: 'critical_role_flag', default: false })
  criticalRoleFlag: boolean;

  @Column({ name: 'hire_date', type: 'date', nullable: true })
  hireDate: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;
}
