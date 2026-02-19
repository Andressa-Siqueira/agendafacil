import { Tenant } from './tenant.entity';
export declare enum UserRole {
    TENANT_ADMIN = "TENANT_ADMIN",
    OPERATOR = "OPERATOR",
    CITIZEN = "CITIZEN"
}
export declare class User {
    id: string;
    tenantId: string;
    tenant: Tenant;
    email: string;
    passwordHash: string;
    fullName: string;
    cpf: string;
    phone: string;
    role: UserRole;
    preferredLocale: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
