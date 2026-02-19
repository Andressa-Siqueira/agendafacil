import { Injectable, NestMiddleware, BadRequestException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { TenantService } from './tenant.service';
import { TenantContextService } from './tenant-context.service';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(
    private readonly tenantService: TenantService,
    private readonly tenantContext: TenantContextService,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const host = req.headers.host || '';
    
    // Skip tenant resolution for health check and docs
    if (
      req.path === '/health' ||
      req.path.startsWith('/api/docs')
    ) {
      return next();
    }

    // Check for tenant header - this takes priority
    const tenantIdHeader = req.headers['x-tenant-id'] as string;
    if (tenantIdHeader) {
      const tenant = await this.tenantService.findById(tenantIdHeader);
      if (tenant && tenant.isActive) {
        this.tenantContext.setTenantId(tenant.id);
        return next();
      }
    }

    // For auth endpoints, try to get tenant from header or use default
    if (req.path.startsWith('/api/auth/login') || req.path.startsWith('/api/auth/register')) {
      // In development, always use the default 'saude' tenant
      if (process.env.NODE_ENV === 'development' || host.includes('localhost')) {
        const defaultTenant = await this.tenantService.findBySlug('saude');
        if (defaultTenant && defaultTenant.isActive) {
          this.tenantContext.setTenantId(defaultTenant.id);
          return next();
        }
      }
      throw new BadRequestException('Tenant not resolved');
    }

    try {
      const tenant = await this.tenantService.findByHost(host);
      
      if (!tenant) {
        // For development, allow a default tenant or skip
        if (process.env.NODE_ENV === 'development' && host.includes('localhost')) {
          // Try to find or create a default tenant
          const defaultTenant = await this.tenantService.findBySlug('saude');
          if (defaultTenant) {
            this.tenantContext.setTenantId(defaultTenant.id);
            return next();
          }
        }
        throw new BadRequestException('Invalid tenant');
      }

      // Tenant is already set in context by findByHost
      next();
    } catch (error) {
      next(error);
    }
  }
}
