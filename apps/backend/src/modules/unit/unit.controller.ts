import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UnitService, CreateUnitDto, UpdateUnitDto } from './unit.service';
import { TenantService } from '../tenant/tenant.service';
import { TenantContextService } from '../tenant/tenant-context.service';

@Controller('api/tenants/:tenantSlug/units')
export class UnitController {
  constructor(
    private unitService: UnitService,
    private tenantService: TenantService,
    private tenantContext: TenantContextService,
  ) {}

  // Get all units for a tenant
  @Get()
  async findAll(@Param('tenantSlug') tenantSlug: string) {
    // Resolve tenant by slug and set context
    const tenant = await this.tenantService.resolveBySlug(tenantSlug);
    return this.unitService.findAll();
  }

  // Get a single unit by ID
  @Get(':id')
  async findOne(
    @Param('tenantSlug') tenantSlug: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    await this.tenantService.resolveBySlug(tenantSlug);
    return this.unitService.findOne(id);
  }

  // Create a new unit
  @Post()
  async create(
    @Param('tenantSlug') tenantSlug: string,
    @Body() data: CreateUnitDto,
  ) {
    await this.tenantService.resolveBySlug(tenantSlug);
    return this.unitService.create(data);
  }

  // Update an existing unit
  @Put(':id')
  async update(
    @Param('tenantSlug') tenantSlug: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() data: UpdateUnitDto,
  ) {
    await this.tenantService.resolveBySlug(tenantSlug);
    return this.unitService.update(id, data);
  }

  // Delete a unit
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(
    @Param('tenantSlug') tenantSlug: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    await this.tenantService.resolveBySlug(tenantSlug);
    return this.unitService.delete(id);
  }
}
