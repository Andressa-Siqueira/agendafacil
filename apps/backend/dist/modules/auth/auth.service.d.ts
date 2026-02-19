import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { TenantService } from '../tenant/tenant.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { User, UserRole } from '../../entities/user.entity';
import { TenantContextService } from '../tenant/tenant-context.service';
export interface JwtPayload {
    sub: string;
    tenantId: string;
    roles: UserRole[];
    email: string;
}
export interface AuthResponse {
    access_token: string;
    user: {
        id: string;
        email: string;
        fullName: string;
        role: UserRole;
        tenantId: string;
        preferredLocale: string;
    };
}
export declare class AuthService {
    private readonly jwtService;
    private readonly userService;
    private readonly tenantService;
    private readonly tenantContext;
    constructor(jwtService: JwtService, userService: UserService, tenantService: TenantService, tenantContext: TenantContextService);
    register(dto: RegisterDto): Promise<AuthResponse>;
    login(dto: LoginDto): Promise<AuthResponse>;
    refresh(userId: string): Promise<AuthResponse>;
    validateUser(payload: JwtPayload): Promise<User | null>;
    private generateTokens;
}
