import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Employee } from './employee.entity';
import { IsString, IsOptional, IsBoolean, IsEmail } from 'class-validator';

export class CreateEmployeeDto {
  @IsString() employeeNumber: string;
  @IsString() firstName: string;
  @IsString() lastName: string;
  @IsEmail() email: string;
  @IsString() jobTitle: string;
  @IsString() jobFamily: string;
  @IsOptional() @IsString() jobLevel?: string;
  @IsString() organizationId: string;
  @IsOptional() @IsString() managerId?: string;
  @IsOptional() @IsBoolean() criticalRoleFlag?: boolean;
  @IsOptional() @IsString() hireDate?: string;
}

@Injectable()
export class EmployeesService {
  constructor(@InjectRepository(Employee) private repo: Repository<Employee>) {}

  findAll(organizationId?: string): Promise<Employee[]> {
    const query = this.repo
      .createQueryBuilder('emp')
      .leftJoinAndSelect('emp.organization', 'org')
      .leftJoinAndSelect('emp.manager', 'mgr')
      .where('emp.isActive = true');

    if (organizationId) {
      query.andWhere('emp.organizationId = :organizationId', { organizationId });
    }
    return query.getMany();
  }

  async findOne(id: string): Promise<Employee> {
    const emp = await this.repo.findOne({
      where: { id },
      relations: ['organization', 'manager'],
    });
    if (!emp) throw new NotFoundException(`Employee ${id} not found`);
    return emp;
  }

  async create(dto: CreateEmployeeDto): Promise<Employee> {
    const emp = this.repo.create(dto);
    return this.repo.save(emp);
  }

  async update(id: string, dto: Partial<CreateEmployeeDto>): Promise<Employee> {
    await this.findOne(id);
    await this.repo.update(id, dto);
    return this.findOne(id);
  }

  findCritical(): Promise<Employee[]> {
    return this.repo.find({
      where: { criticalRoleFlag: true, isActive: true },
      relations: ['organization'],
    });
  }
}
