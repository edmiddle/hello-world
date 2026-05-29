import { Entity, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { BaseEntity } from '../common/entities/base.entity';

@Entity('organizations')
export class Organization extends BaseEntity {
  @Column()
  name: string;

  @Column({ unique: true })
  code: string;

  @Column({ name: 'parent_id', nullable: true })
  parentId: string;

  @ManyToOne(() => Organization, (org) => org.children, { nullable: true })
  @JoinColumn({ name: 'parent_id' })
  parent: Organization;

  @OneToMany(() => Organization, (org) => org.parent)
  children: Organization[];

  @Column({ name: 'effective_start_date', type: 'date' })
  effectiveStartDate: string;

  @Column({ name: 'effective_end_date', type: 'date', nullable: true })
  effectiveEndDate: string;

  @Column({ name: 'hrbp_user_id', nullable: true })
  hrbpUserId: string;
}
