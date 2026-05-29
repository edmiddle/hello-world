import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization } from './organization.entity';
import { IsString, IsOptional, IsDateString } from 'class-validator';

export class CreateOrganizationDto {
  @IsString() name: string;
  @IsString() code: string;
  @IsOptional() @IsString() parentId?: string;
  @IsDateString() effectiveStartDate: string;
  @IsOptional() @IsString() hrbpUserId?: string;
}

@Injectable()
export class OrganizationsService {
  constructor(@InjectRepository(Organization) private repo: Repository<Organization>) {}

  findAll(): Promise<Organization[]> {
    return this.repo.find({ relations: ['parent', 'children'] });
  }

  async findOne(id: string): Promise<Organization> {
    const org = await this.repo.findOne({ where: { id }, relations: ['parent', 'children'] });
    if (!org) throw new NotFoundException(`Organization ${id} not found`);
    return org;
  }

  async create(dto: CreateOrganizationDto): Promise<Organization> {
    const org = this.repo.create(dto);
    return this.repo.save(org);
  }

  async update(id: string, dto: Partial<CreateOrganizationDto>): Promise<Organization> {
    await this.findOne(id);
    await this.repo.update(id, dto);
    return this.findOne(id);
  }
}
