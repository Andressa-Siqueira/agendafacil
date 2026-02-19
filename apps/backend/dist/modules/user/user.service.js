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
exports.UserService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../../entities/user.entity");
const tenant_context_service_1 = require("../tenant/tenant-context.service");
let UserService = class UserService {
    constructor(userRepository, tenantContext) {
        this.userRepository = userRepository;
        this.tenantContext = tenantContext;
    }
    async create(data) {
        const user = this.userRepository.create(data);
        return this.userRepository.save(user);
    }
    async findById(id) {
        return this.userRepository.findOne({ where: { id } });
    }
    async findByEmail(email, tenantId) {
        return this.userRepository.findOne({
            where: { email, tenantId },
        });
    }
    async findByCpf(cpf, tenantId) {
        return this.userRepository.findOne({
            where: { cpf, tenantId },
        });
    }
    async findAll(tenantId, role) {
        const query = this.userRepository
            .createQueryBuilder('user')
            .where('user.tenantId = :tenantId', { tenantId });
        if (role) {
            query.andWhere('user.role = :role', { role });
        }
        return query.orderBy('user.fullName', 'ASC').getMany();
    }
    async update(id, data) {
        const user = await this.findById(id);
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        Object.assign(user, data);
        return this.userRepository.save(user);
    }
    async deactivate(id) {
        await this.update(id, { isActive: false });
    }
    async activate(id) {
        await this.update(id, { isActive: true });
    }
};
exports.UserService = UserService;
exports.UserService = UserService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        tenant_context_service_1.TenantContextService])
], UserService);
//# sourceMappingURL=user.service.js.map