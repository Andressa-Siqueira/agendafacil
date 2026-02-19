import { Repository } from 'typeorm';
import { Unit } from '../../entities/unit.entity';
import { TenantContextService } from '../tenant/tenant-context.service';
export declare class UnitService {
    private unitRepo;
    private tenantContext;
    constructor(unitRepo: Repository<Unit>, tenantContext: TenantContextService);
    findAll(): Promise<Unit[]>;
    findOne(id: string): Promise<Unit | null>;
    create(data: Partial<Unit>): Promise<Unit>;
    update(id: string, data: {
        name?: string;
        address?: string;
        timezone?: string;
        active?: boolean;
    }): Promise<Unit | null>;
    delete(id: string): Promise<void>;
}
