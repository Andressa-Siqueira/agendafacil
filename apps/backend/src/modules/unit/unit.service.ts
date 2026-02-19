import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Unit } from '../../entities/unit.entity';
import { TenantContextService } from '../tenant/tenant-context.service';

@Injectable()
export class UnitService {
  constructor(
    @InjectRepository(Unit)
    private unitRepo: Repository<Unit>,
    private tenantContext: TenantContextService,
  ) {}

  async findAll(): Promise<Unit[]> {
    const tenantId = this.tenantContext.requireTenantId();
    return this.unitRepo.find({
      where: { tenantId },
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Unit | null> {
    const tenantId = this.tenantContext.requireTenantId();
    return this.unitRepo.findOne({
      where: { id, tenantId },
    });
  }

  async create(data: Partial<Unit>): Promise<Unit> {
    const tenantId = this.tenantContext.requireTenantId();
    const unit = this.unitRepo.create({ ...data, tenantId });
    return this.unitRepo.save(unit);
  }

  async update(id: string, data: {
    name?: string;
    address?: string;
    timezone?: string;
    active?: boolean;
  }): Promise<Unit | null> {
    const tenantId = this.tenantContext.requireTenantId();
    await this.unitRepo.update({ id, tenantId }, data);
    return this.findOne(id);
  }

  async delete(id: string): Promise<void> {
    const tenantId = this.tenantContext.requireTenantId();
    await this.unitRepo.delete({ id, tenantId });
  }
}
