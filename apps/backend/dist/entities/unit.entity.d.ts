import { Tenant } from './tenant.entity';
export declare class Unit {
    id: string;
    tenantId: string;
    tenant: Tenant;
    name: string;
    address: string;
    timezone: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
