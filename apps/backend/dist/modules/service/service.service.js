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
exports.ServiceService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const service_entity_1 = require("../../entities/service.entity");
const tenant_context_service_1 = require("../tenant/tenant-context.service");
let ServiceService = class ServiceService {
    constructor(serviceRepo, tenantContext) {
        this.serviceRepo = serviceRepo;
        this.tenantContext = tenantContext;
    }
    async findAll() {
        const tenantId = this.tenantContext.requireTenantId();
        return this.serviceRepo.find({
            where: { tenantId },
            order: { name: 'ASC' },
        });
    }
    async findOne(id) {
        const tenantId = this.tenantContext.requireTenantId();
        return this.serviceRepo.findOne({
            where: { id, tenantId },
        });
    }
    async create(data) {
        const tenantId = this.tenantContext.requireTenantId();
        const service = this.serviceRepo.create({ ...data, tenantId });
        return this.serviceRepo.save(service);
    }
    async update(id, data) {
        const tenantId = this.tenantContext.requireTenantId();
        await this.serviceRepo.update({ id, tenantId }, data);
        return this.findOne(id);
    }
    async delete(id) {
        const tenantId = this.tenantContext.requireTenantId();
        await this.serviceRepo.delete({ id, tenantId });
    }
};
exports.ServiceService = ServiceService;
exports.ServiceService = ServiceService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(service_entity_1.Service)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        tenant_context_service_1.TenantContextService])
], ServiceService);
//# sourceMappingURL=service.service.js.map