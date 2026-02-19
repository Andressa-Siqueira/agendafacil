import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Service } from '../../entities/service.entity';
import { TenantContextService } from '../tenant/tenant-context.service';

@Injectable()
export class ServiceService {
  constructor(
    @InjectRepository(Service)
    private serviceRepo: Repository<Service>,
    private tenantContext: TenantContextService,
  ) {}

  async findAll(): Promise<Service[]> {
    const tenantId = this.tenantContext.requireTenantId();
    return this.serviceRepo.find({
      where: { tenantId },
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Service | null> {
    const tenantId = this.tenantContext.requireTenantId();
    return this.serviceRepo.findOne({
      where: { id, tenantId },
    });
  }

  async create(data: Partial<Service>): Promise<Service> {
    const tenantId = this.tenantContext.requireTenantId();
    const service = this.serviceRepo.create({ ...data, tenantId });
    return this.serviceRepo.save(service);
  }

  async update(id: string, data: {
    name?: string;
    description?: string;
    durationMinutes?: number;
    capacityPerSlot?: number;
    requiredDocs?: string[];
    active?: boolean;
  }): Promise<Service | null> {
    const tenantId = this.tenantContext.requireTenantId();
    await this.serviceRepo.update({ id, tenantId }, data);
    return this.findOne(id);
  }

  async delete(id: string): Promise<void> {
    const tenantId = this.tenantContext.requireTenantId();
    await this.serviceRepo.delete({ id, tenantId });
  }
}
