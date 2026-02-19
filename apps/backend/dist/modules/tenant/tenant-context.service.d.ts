export declare class TenantContextService {
    private tenantId;
    setTenantId(tenantId: string): void;
    getTenantId(): string | null;
    requireTenantId(): string;
}
