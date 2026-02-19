import { Repository } from 'typeorm';
import { Tenant } from '../../entities/tenant.entity';
import { TenantContextService } from './tenant-context.service';
export declare class TenantService {
    private readonly tenantRepository;
    private readonly tenantContext;
    private tenantCache;
    private readonly CACHE_TTL;
    constructor(tenantRepository: Repository<Tenant>, tenantContext: TenantContextService);
    resolveBySlug(slug: string): Promise<Tenant>;
    findById(id: string): Promise<Tenant | null>;
    findBySlug(slug: string): Promise<Tenant | null>;
    findByHost(host: string): Promise<Tenant | null>;
    private extractSubdomain;
    clearCache(): void;
}
