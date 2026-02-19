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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const tenant_entity_1 = require("../../entities/tenant.entity");
const tenant_context_service_1 = require("./tenant-context.service");
let TenantService = class TenantService {
    constructor(tenantRepository, tenantContext) {
        this.tenantRepository = tenantRepository;
        this.tenantContext = tenantContext;
        this.tenantCache = new Map();
        this.CACHE_TTL = 5 * 60 * 1000;
    }
    async resolveBySlug(slug) {
        const cached = this.tenantCache.get(slug);
        if (cached && cached.expires > Date.now()) {
            this.tenantContext.setTenantId(cached.tenant.id);
            return cached.tenant;
        }
        const tenant = await this.tenantRepository.findOne({
            where: { slug, isActive: true },
        });
        if (!tenant) {
            throw new common_1.NotFoundException('Tenant not found');
        }
        this.tenantCache.set(slug, {
            tenant,
            expires: Date.now() + this.CACHE_TTL,
        });
        this.tenantContext.setTenantId(tenant.id);
        return tenant;
    }
    async findById(id) {
        return this.tenantRepository.findOne({ where: { id } });
    }
    async findBySlug(slug) {
        return this.tenantRepository.findOne({ where: { slug, isActive: true } });
    }
    async findByHost(host) {
        const subdomain = this.extractSubdomain(host);
        if (!subdomain) {
            return null;
        }
        try {
            return await this.resolveBySlug(subdomain);
        }
        catch {
            return null;
        }
    }
    extractSubdomain(host) {
        if (host.includes('localhost') || host.includes('127.0.0.1')) {
            return null;
        }
        const hostname = host.split(':')[0];
        const parts = hostname.split('.');
        if (parts.length >= 3) {
            return parts[0];
        }
        return null;
    }
    clearCache() {
        this.tenantCache.clear();
    }
};
exports.TenantService = TenantService;
exports.TenantService = TenantService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(tenant_entity_1.Tenant)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        tenant_context_service_1.TenantContextService])
], TenantService);
//# sourceMappingURL=tenant.service.js.map