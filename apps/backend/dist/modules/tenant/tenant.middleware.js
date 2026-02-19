"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantMiddleware = void 0;
const common_1 = require("@nestjs/common");
const tenant_service_1 = require("./tenant.service");
const tenant_context_service_1 = require("./tenant-context.service");
let TenantMiddleware = class TenantMiddleware {
    constructor(tenantService, tenantContext) {
        this.tenantService = tenantService;
        this.tenantContext = tenantContext;
    }
    async use(req, res, next) {
        const host = req.headers.host || '';
        if (req.path === '/health' ||
            req.path.startsWith('/api/docs')) {
            return next();
        }
        const tenantIdHeader = req.headers['x-tenant-id'];
        if (tenantIdHeader) {
            const tenant = await this.tenantService.findById(tenantIdHeader);
            if (tenant && tenant.isActive) {
                this.tenantContext.setTenantId(tenant.id);
                return next();
            }
        }
        if (req.path.startsWith('/api/auth/login') || req.path.startsWith('/api/auth/register')) {
            if (process.env.NODE_ENV === 'development' || host.includes('localhost')) {
                const defaultTenant = await this.tenantService.findBySlug('saude');
                if (defaultTenant && defaultTenant.isActive) {
                    this.tenantContext.setTenantId(defaultTenant.id);
                    return next();
                }
            }
            throw new common_1.BadRequestException('Tenant not resolved');
        }
        try {
            const tenant = await this.tenantService.findByHost(host);
            if (!tenant) {
                if (process.env.NODE_ENV === 'development' && host.includes('localhost')) {
                    const defaultTenant = await this.tenantService.findBySlug('saude');
                    if (defaultTenant) {
                        this.tenantContext.setTenantId(defaultTenant.id);
                        return next();
                    }
                }
                throw new common_1.BadRequestException('Invalid tenant');
            }
            next();
        }
        catch (error) {
            next(error);
        }
    }
};
exports.TenantMiddleware = TenantMiddleware;
exports.TenantMiddleware = TenantMiddleware = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [tenant_service_1.TenantService,
        tenant_context_service_1.TenantContextService])
], TenantMiddleware);
//# sourceMappingURL=tenant.middleware.js.map