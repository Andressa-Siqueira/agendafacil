import { Tenant } from './tenant.entity';
export declare class Service {
    id: string;
    tenantId: string;
    tenant: Tenant;
    name: string;
    description: string;
    durationMinutes: number;
    capacityPerSlot: number;
    requiredDocs: string[];
    instructions: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
