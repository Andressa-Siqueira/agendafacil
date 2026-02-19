import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tenant } from '../../entities/tenant.entity';
import { TenantContextService } from './tenant-context.service';

@Injectable()
export class TenantService {
  private tenantCache = new Map<string, { tenant: Tenant; expires: number }>();
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  constructor(
    @InjectRepository(Tenant)
    private readonly tenantRepository: Repository<Tenant>,
    private readonly tenantContext: TenantContextService,
  ) {}

  async resolveBySlug(slug: string): Promise<Tenant> {
    // Check cache first
    const cached = this.tenantCache.get(slug);
    if (cached && cached.expires > Date.now()) {
      this.tenantContext.setTenantId(cached.tenant.id);
      return cached.tenant;
    }

    // Query database
    const tenant = await this.tenantRepository.findOne({
      where: { slug, isActive: true },
    });

    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    // Cache it
    this.tenantCache.set(slug, {
      tenant,
      expires: Date.now() + this.CACHE_TTL,
    });

    this.tenantContext.setTenantId(tenant.id);
    return tenant;
  }

  async findById(id: string): Promise<Tenant | null> {
    return this.tenantRepository.findOne({ where: { id } });
  }

  async findBySlug(slug: string): Promise<Tenant | null> {
    return this.tenantRepository.findOne({ where: { slug, isActive: true } });
  }

  async findByHost(host: string): Promise<Tenant | null> {
    // Parse subdomain from host
    // Example: saude.cidade.gov.app -> saude
    const subdomain = this.extractSubdomain(host);

    if (!subdomain) {
      return null;
    }

    try {
      return await this.resolveBySlug(subdomain);
    } catch {
      return null;
    }
  }

  private extractSubdomain(host: string): string | null {
    // Skip localhost
    if (host.includes('localhost') || host.includes('127.0.0.1')) {
      return null;
    }

    // Skip ports
    const hostname = host.split(':')[0];

    // Split by dots
    const parts = hostname.split('.');

    // If more than 2 parts, first part is subdomain
    if (parts.length >= 3) {
      return parts[0];
    }

    return null;
  }

  clearCache(): void {
    this.tenantCache.clear();
  }
}
