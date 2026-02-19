import { Repository } from 'typeorm';
import { Service } from '../../entities/service.entity';
import { TenantContextService } from '../tenant/tenant-context.service';
export declare class ServiceService {
    private serviceRepo;
    private tenantContext;
    constructor(serviceRepo: Repository<Service>, tenantContext: TenantContextService);
    findAll(): Promise<Service[]>;
    findOne(id: string): Promise<Service | null>;
    create(data: Partial<Service>): Promise<Service>;
    update(id: string, data: {
        name?: string;
        description?: string;
        durationMinutes?: number;
        capacityPerSlot?: number;
        requiredDocs?: string[];
        active?: boolean;
    }): Promise<Service | null>;
    delete(id: string): Promise<void>;
}
