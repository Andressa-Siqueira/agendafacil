import { Injectable, Scope } from '@nestjs/common';

/**
 * Armazena o tenant_id atual da requisição.
 * Injetado como Request-scoped para cada requisição HTTP.
 */
@Injectable({ scope: Scope.REQUEST })
export class TenantContextService {
  private tenantId: string | null = null;

  setTenantId(tenantId: string): void {
    this.tenantId = tenantId;
  }

  getTenantId(): string | null {
    return this.tenantId;
  }

  requireTenantId(): string {
    if (!this.tenantId) {
      throw new Error('Tenant ID not set in context');
    }
    return this.tenantId;
  }
}
