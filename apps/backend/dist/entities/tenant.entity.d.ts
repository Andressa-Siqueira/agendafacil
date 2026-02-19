export declare class Tenant {
    id: string;
    slug: string;
    name: string;
    defaultLocale: string;
    defaultTimezone: string;
    settings: Record<string, unknown>;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
