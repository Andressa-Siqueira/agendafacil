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
exports.UnitService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const unit_entity_1 = require("../../entities/unit.entity");
const tenant_context_service_1 = require("../tenant/tenant-context.service");
let UnitService = class UnitService {
    constructor(unitRepo, tenantContext) {
        this.unitRepo = unitRepo;
        this.tenantContext = tenantContext;
    }
    async findAll() {
        const tenantId = this.tenantContext.requireTenantId();
        return this.unitRepo.find({
            where: { tenantId },
            order: { name: 'ASC' },
        });
    }
    async findOne(id) {
        const tenantId = this.tenantContext.requireTenantId();
        return this.unitRepo.findOne({
            where: { id, tenantId },
        });
    }
    async create(data) {
        const tenantId = this.tenantContext.requireTenantId();
        const unit = this.unitRepo.create({ ...data, tenantId });
        return this.unitRepo.save(unit);
    }
    async update(id, data) {
        const tenantId = this.tenantContext.requireTenantId();
        await this.unitRepo.update({ id, tenantId }, data);
        return this.findOne(id);
    }
    async delete(id) {
        const tenantId = this.tenantContext.requireTenantId();
        await this.unitRepo.delete({ id, tenantId });
    }
};
exports.UnitService = UnitService;
exports.UnitService = UnitService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(unit_entity_1.Unit)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        tenant_context_service_1.TenantContextService])
], UnitService);
//# sourceMappingURL=unit.service.js.map