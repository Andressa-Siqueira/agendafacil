"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const typeorm_1 = require("typeorm");
const bcrypt = require("bcrypt");
const tenant_entity_1 = require("./entities/tenant.entity");
const user_entity_1 = require("./entities/user.entity");
const service_entity_1 = require("./entities/service.entity");
const unit_entity_1 = require("./entities/unit.entity");
async function seed() {
    const dataSource = new typeorm_1.DataSource({
        type: 'postgres',
        host: 'localhost',
        port: 5432,
        username: 'agendafacil',
        password: 'agendafacil_dev',
        database: 'agendafacil',
        entities: [tenant_entity_1.Tenant, user_entity_1.User, service_entity_1.Service, unit_entity_1.Unit],
        synchronize: false,
    });
    await dataSource.initialize();
    console.log('🔄 Conectado ao banco de dados');
    const tenantRepo = dataSource.getRepository(tenant_entity_1.Tenant);
    let tenant = await tenantRepo.findOne({ where: { slug: 'saude' } });
    if (!tenant) {
        tenant = await tenantRepo.save({
            slug: 'saude',
            name: 'Secretaria Municipal de Saúde',
            defaultLocale: 'pt-BR',
            defaultTimezone: 'America/Manaus',
            settings: {
                minAdvanceHours: 2,
                maxAdvanceDays: 30,
                cancelBeforeHours: 24,
            },
        });
        console.log('✅ Tenant criado: saude');
    }
    const userRepo = dataSource.getRepository(user_entity_1.User);
    const adminExists = await userRepo.findOne({
        where: { email: 'admin@saude.cidade.gov.app', tenantId: tenant.id }
    });
    if (!adminExists) {
        await userRepo.save({
            tenantId: tenant.id,
            email: 'admin@saude.cidade.gov.app',
            passwordHash: await bcrypt.hash('admin123', 12),
            fullName: 'Administrador',
            role: user_entity_1.UserRole.TENANT_ADMIN,
        });
        console.log('✅ Admin criado: admin@saude.cidade.gov.app / admin123');
    }
    const operatorExists = await userRepo.findOne({
        where: { email: 'operador@saude.cidade.gov.app', tenantId: tenant.id }
    });
    if (!operatorExists) {
        await userRepo.save({
            tenantId: tenant.id,
            email: 'operador@saude.cidade.gov.app',
            passwordHash: await bcrypt.hash('operador123', 12),
            fullName: 'Operador',
            role: user_entity_1.UserRole.OPERATOR,
        });
        console.log('✅ Operador criado: operador@saude.cidade.gov.app / operador123');
    }
    const serviceRepo = dataSource.getRepository(service_entity_1.Service);
    const services = [
        { name: 'Vacinação', description: 'Vacinação contra gripes e outras doenças', durationMinutes: 15, capacityPerSlot: 3 },
        { name: 'Consulta Médica', description: 'Consulta com médico generalista', durationMinutes: 30, capacityPerSlot: 1 },
        { name: 'Exames Laboratoriais', description: 'Coleta de sangue e outros exames', durationMinutes: 10, capacityPerSlot: 5 },
        { name: 'Emissão de Carteira de Identidade', description: 'Primeira via ou renovação', durationMinutes: 20, capacityPerSlot: 2 },
    ];
    for (const s of services) {
        const exists = await serviceRepo.findOne({ where: { name: s.name, tenantId: tenant.id } });
        if (!exists) {
            await serviceRepo.save({ ...s, tenantId: tenant.id });
            console.log(`✅ Serviço criado: ${s.name}`);
        }
    }
    const unitRepo = dataSource.getRepository(unit_entity_1.Unit);
    const units = [
        { name: 'UBS Centro', address: 'Av. Principal, 100 - Centro' },
        { name: 'UBS Norte', address: 'Av. Norte, 500 - Bairro Norte' },
        { name: 'UBS Sul', address: 'Av. Sul, 200 - Bairro Sul' },
    ];
    for (const u of units) {
        const exists = await unitRepo.findOne({ where: { name: u.name, tenantId: tenant.id } });
        if (!exists) {
            await unitRepo.save({ ...u, tenantId: tenant.id });
            console.log(`✅ Unidade criada: ${u.name}`);
        }
    }
    console.log('🎉 Seed concluído com sucesso!');
    await dataSource.destroy();
}
seed().catch(console.error);
//# sourceMappingURL=seed.js.map