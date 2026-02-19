import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ServiceService } from './service.service';

@Controller('services')
export class ServiceController {
  constructor(private serviceService: ServiceService) {}

  @Get()
  findAll() {
    return this.serviceService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.serviceService.findOne(id);
  }

  @Post()
  create(@Body() data: {
    name: string;
    description?: string;
    durationMinutes: number;
    capacityPerSlot: number;
    requiredDocs?: string[];
    active?: boolean;
  }) {
    return this.serviceService.create(data);
  }

  @Put(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() data: {
      name?: string;
      description?: string;
      durationMinutes?: number;
      capacityPerSlot?: number;
      requiredDocs?: string[];
      active?: boolean;
    },
  ) {
    return this.serviceService.update(id, data);
  }

  @Delete(':id')
  delete(@Param('id', ParseUUIDPipe) id: string) {
    return this.serviceService.delete(id);
  }
}
