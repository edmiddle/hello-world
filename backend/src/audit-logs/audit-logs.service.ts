import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from './audit-log.entity';

export interface CreateAuditLogDto {
  userId?: string;
  userEmail?: string;
  action: string;
  entityType: string;
  entityId?: string;
  oldValues?: Record<string, unknown>;
  newValues?: Record<string, unknown>;
  ipAddress?: string;
}

@Injectable()
export class AuditLogsService {
  constructor(@InjectRepository(AuditLog) private repo: Repository<AuditLog>) {}

  async log(dto: CreateAuditLogDto): Promise<AuditLog> {
    const entry = this.repo.create(dto);
    return this.repo.save(entry);
  }

  findAll(entityType?: string, limit = 100): Promise<AuditLog[]> {
    const qb = this.repo.createQueryBuilder('log').orderBy('log.createdAt', 'DESC').take(limit);
    if (entityType) qb.where('log.entityType = :entityType', { entityType });
    return qb.getMany();
  }

  findByEntity(entityType: string, entityId: string): Promise<AuditLog[]> {
    return this.repo.find({
      where: { entityType, entityId },
      order: { createdAt: 'DESC' },
    });
  }
}
