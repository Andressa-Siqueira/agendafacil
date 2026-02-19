import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from '../../entities/user.entity';
import { TenantContextService } from '../tenant/tenant-context.service';

interface CreateUserData {
  tenantId: string;
  email: string;
  passwordHash: string;
  fullName: string;
  cpf?: string;
  phone?: string;
  role: UserRole;
  preferredLocale?: string;
}

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly tenantContext: TenantContextService,
  ) {}

  async create(data: CreateUserData): Promise<User> {
    const user = this.userRepository.create(data);
    return this.userRepository.save(user);
  }

  async findById(id: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { id } });
  }

  async findByEmail(email: string, tenantId: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email, tenantId },
    });
  }

  async findByCpf(cpf: string, tenantId: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { cpf, tenantId },
    });
  }

  async findAll(tenantId: string, role?: UserRole): Promise<User[]> {
    const query = this.userRepository
      .createQueryBuilder('user')
      .where('user.tenantId = :tenantId', { tenantId });

    if (role) {
      query.andWhere('user.role = :role', { role });
    }

    return query.orderBy('user.fullName', 'ASC').getMany();
  }

  async update(id: string, data: Partial<User>): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    Object.assign(user, data);
    return this.userRepository.save(user);
  }

  async deactivate(id: string): Promise<void> {
    await this.update(id, { isActive: false });
  }

  async activate(id: string): Promise<void> {
    await this.update(id, { isActive: true });
  }
}
