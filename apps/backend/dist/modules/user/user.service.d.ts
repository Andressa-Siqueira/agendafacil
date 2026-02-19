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
export declare class UserService {
    private readonly userRepository;
    private readonly tenantContext;
    constructor(userRepository: Repository<User>, tenantContext: TenantContextService);
    create(data: CreateUserData): Promise<User>;
    findById(id: string): Promise<User | null>;
    findByEmail(email: string, tenantId: string): Promise<User | null>;
    findByCpf(cpf: string, tenantId: string): Promise<User | null>;
    findAll(tenantId: string, role?: UserRole): Promise<User[]>;
    update(id: string, data: Partial<User>): Promise<User>;
    deactivate(id: string): Promise<void>;
    activate(id: string): Promise<void>;
}
export {};
