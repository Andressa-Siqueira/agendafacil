import { NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { TenantService } from './tenant.service';
import { TenantContextService } from './tenant-context.service';
export declare class TenantMiddleware implements NestMiddleware {
    private readonly tenantService;
    private readonly tenantContext;
    constructor(tenantService: TenantService, tenantContext: TenantContextService);
    use(req: Request, res: Response, next: NextFunction): Promise<void>;
}
