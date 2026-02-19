import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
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

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userService: UserService,
    private readonly tenantService: TenantService,
    private readonly tenantContext: TenantContextService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponse> {
    let tenantId = this.tenantContext.getTenantId();
    
    // For development, use default tenant if not set
    if (!tenantId && dto.tenantId) {
      tenantId = dto.tenantId;
    }
    
    if (!tenantId) {
      // Try to get from service if in development
      const defaultTenant = await this.tenantService.findBySlug('saude');
      if (defaultTenant) {
        tenantId = defaultTenant.id;
      }
    }

    if (!tenantId) {
      throw new UnauthorizedException('Tenant not resolved');
    }

    // Check if user exists
    const existing = await this.userService.findByEmail(dto.email, tenantId);
    if (existing) {
      throw new ConflictException('auth.email_exists');
    }

    // Check CPF uniqueness if provided
    if (dto.cpf) {
      const existingCpf = await this.userService.findByCpf(dto.cpf, tenantId);
      if (existingCpf) {
        throw new ConflictException('auth.cpf_exists');
      }
    }

    // Hash password
    const passwordHash = await bcrypt.hash(dto.password, 12);

    // Create user
    const user = await this.userService.create({
      tenantId,
      email: dto.email,
      passwordHash,
      fullName: dto.fullName || dto.name,
      cpf: dto.cpf,
      phone: dto.phone,
      role: UserRole.CITIZEN,
      preferredLocale: dto.preferredLocale || 'pt-BR',
    });

    return this.generateTokens(user);
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    let tenantId = this.tenantContext.getTenantId();
    
    // For development, use default tenant if not set
    if (!tenantId) {
      const defaultTenant = await this.tenantService.findBySlug('saude');
      if (defaultTenant) {
        tenantId = defaultTenant.id;
      }
    }

    if (!tenantId) {
      throw new UnauthorizedException('Tenant not resolved');
    }

    const user = await this.userService.findByEmail(dto.email, tenantId);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('auth.invalid_credentials');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('auth.invalid_credentials');
    }

    return this.generateTokens(user);
  }

  async refresh(userId: string): Promise<AuthResponse> {
    const user = await this.userService.findById(userId);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('auth.invalid_token');
    }

    return this.generateTokens(user);
  }

  async validateUser(payload: JwtPayload): Promise<User | null> {
    return this.userService.findById(payload.sub);
  }

  private generateTokens(user: User): AuthResponse {
    const payload: JwtPayload = {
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
}
