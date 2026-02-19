import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Unit } from '../../entities/unit.entity';
import { TenantContextService } from '../tenant/tenant-context.service';

export interface CreateUnitDto {
  name: string;
  slug: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  phone?: string;
  email?: string;
  timezone?: string;
}

export interface UpdateUnitDto {
  name?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  phone?: string;
  email?: string;
  timezone?: string;
  isActive?: boolean;
}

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

  async findBySlug(slug: string): Promise<Unit | null> {
    const tenantId = this.tenantContext.requireTenantId();
    return this.unitRepo.findOne({
      where: { slug, tenantId },
    });
  }

  async create(data: CreateUnitDto): Promise<Unit> {
    const tenantId = this.tenantContext.requireTenantId();

    // Check if slug already exists for this tenant
    const existingUnit = await this.unitRepo.findOne({
      where: { slug: data.slug, tenantId },
    });

    if (existingUnit) {
      throw new ConflictException('Unit with this slug already exists');
    }

    const unit = this.unitRepo.create({
      ...data,
      tenantId,
    });
    return this.unitRepo.save(unit);
  }

  async update(id: string, data: UpdateUnitDto): Promise<Unit | null> {
    const tenantId = this.tenantContext.requireTenantId();
    await this.unitRepo.update({ id, tenantId }, data);
    return this.findOne(id);
  }

  async delete(id: string): Promise<void> {
    const tenantId = this.tenantContext.requireTenantId();
    await this.unitRepo.delete({ id, tenantId });
  }
}
