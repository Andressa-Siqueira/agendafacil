import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Tenant } from './entities/tenant.entity';
import { User, UserRole } from './entities/user.entity';
import { Service } from './entities/service.entity';
import { Unit } from './entities/unit.entity';

async function seed() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'agendafacil',
    password: 'agendafacil_dev',
    database: 'agendafacil',
    entities: [Tenant, User, Service, Unit],
    synchronize: false,
  });

  await dataSource.initialize();

  console.log('🔄 Conectado ao banco de dados');

  // Create Tenant
  const tenantRepo = dataSource.getRepository(Tenant);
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

  // Create Users
  const userRepo = dataSource.getRepository(User);
  
  const adminExists = await userRepo.findOne({ 
    where: { email: 'admin@saude.cidade.gov.app', tenantId: tenant.id } 
  });
  
  if (!adminExists) {
    await userRepo.save({
      tenantId: tenant.id,
      email: 'admin@saude.cidade.gov.app',
      passwordHash: await bcrypt.hash('admin123', 12),
      fullName: 'Administrador',
      role: UserRole.TENANT_ADMIN,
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
      role: UserRole.OPERATOR,
    });
    console.log('✅ Operador criado: operador@saude.cidade.gov.app / operador123');
  }

  // Create Services
  const serviceRepo = dataSource.getRepository(Service);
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

  // Create Units
  const unitRepo = dataSource.getRepository(Unit);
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
