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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = require("bcrypt");
const user_service_1 = require("../user/user.service");
const tenant_service_1 = require("../tenant/tenant.service");
const user_entity_1 = require("../../entities/user.entity");
const tenant_context_service_1 = require("../tenant/tenant-context.service");
let AuthService = class AuthService {
    constructor(jwtService, userService, tenantService, tenantContext) {
        this.jwtService = jwtService;
        this.userService = userService;
        this.tenantService = tenantService;
        this.tenantContext = tenantContext;
    }
    async register(dto) {
        let tenantId = this.tenantContext.getTenantId();
        if (!tenantId && dto.tenantId) {
            tenantId = dto.tenantId;
        }
        if (!tenantId) {
            const defaultTenant = await this.tenantService.findBySlug('saude');
            if (defaultTenant) {
                tenantId = defaultTenant.id;
            }
        }
        if (!tenantId) {
            throw new common_1.UnauthorizedException('Tenant not resolved');
        }
        const existing = await this.userService.findByEmail(dto.email, tenantId);
        if (existing) {
            throw new common_1.ConflictException('auth.email_exists');
        }
        if (dto.cpf) {
            const existingCpf = await this.userService.findByCpf(dto.cpf, tenantId);
            if (existingCpf) {
                throw new common_1.ConflictException('auth.cpf_exists');
            }
        }
        const passwordHash = await bcrypt.hash(dto.password, 12);
        const user = await this.userService.create({
            tenantId,
            email: dto.email,
            passwordHash,
            fullName: dto.fullName || dto.name,
            cpf: dto.cpf,
            phone: dto.phone,
            role: user_entity_1.UserRole.CITIZEN,
            preferredLocale: dto.preferredLocale || 'pt-BR',
        });
        return this.generateTokens(user);
    }
    async login(dto) {
        let tenantId = this.tenantContext.getTenantId();
        if (!tenantId) {
            const defaultTenant = await this.tenantService.findBySlug('saude');
            if (defaultTenant) {
                tenantId = defaultTenant.id;
            }
        }
        if (!tenantId) {
            throw new common_1.UnauthorizedException('Tenant not resolved');
        }
        const user = await this.userService.findByEmail(dto.email, tenantId);
        if (!user || !user.isActive) {
            throw new common_1.UnauthorizedException('auth.invalid_credentials');
        }
        const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
        if (!isPasswordValid) {
            throw new common_1.UnauthorizedException('auth.invalid_credentials');
        }
        return this.generateTokens(user);
    }
    async refresh(userId) {
        const user = await this.userService.findById(userId);
        if (!user || !user.isActive) {
            throw new common_1.UnauthorizedException('auth.invalid_token');
        }
        return this.generateTokens(user);
    }
    async validateUser(payload) {
        return this.userService.findById(payload.sub);
    }
    generateTokens(user) {
        const payload = {
            sub: user.id,
            tenantId: user.tenantId,
            roles: [user.role],
            email: user.email,
        };
        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
                role: user.role,
                tenantId: user.tenantId,
                preferredLocale: user.preferredLocale,
            },
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        user_service_1.UserService,
        tenant_service_1.TenantService,
        tenant_context_service_1.TenantContextService])
], AuthService);
//# sourceMappingURL=auth.service.js.map