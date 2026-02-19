import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { BookingService } from './booking.service';
import { BookingStatus } from '../../entities/booking.entity';
import { AuthGuard } from '@nestjs/passport';

@Controller('bookings')
@UseGuards(AuthGuard('jwt'))
export class BookingController {
  constructor(private bookingService: BookingService) {}

  @Get()
  findAll(
    @Query('status') status?: BookingStatus,
    @Query('date') date?: string,
    @Query('citizenId') citizenId?: string,
  ) {
    return this.bookingService.findAll({ status, date, citizenId });
  }

  @Get('my-bookings')
  findMyBookings(@Query('citizenId') citizenId: string) {
    return this.bookingService.findByCitizen(citizenId);
  }

  @Get('protocol/:protocol')
  findByProtocol(@Param('protocol') protocol: string) {
    return this.bookingService.findByProtocol(protocol);
  }

  @Get('slots/:unitId')
  getAvailableSlots(
    @Param('unitId', ParseUUIDPipe) unitId: string,
    @Query('date') date: string,
    @Query('serviceId') serviceId: string,
  ) {
    return this.bookingService.getAvailableSlots(unitId, date, serviceId);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.bookingService.findOne(id);
  }

  @Post()
  create(
    @Body()
    data: {
      citizenId: string;
      serviceId: string;
      unitId: string;
      date: string;
      startTime: string;
      endTime: string;
      notes?: string;
    },
  ) {
    return this.bookingService.create(data);
  }

  @Put(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body()
    data: {
      date?: string;
      startTime?: string;
      endTime?: string;
      notes?: string;
    },
  ) {
    return this.bookingService.update(id, data);
  }

  @Post(':id/cancel')
  cancel(@Param('id', ParseUUIDPipe) id: string) {
    return this.bookingService.cancel(id);
  }

  @Post(':id/check-in')
  checkIn(@Param('id', ParseUUIDPipe) id: string) {
    return this.bookingService.checkIn(id);
  }

  @Post(':id/complete')
  complete(@Param('id', ParseUUIDPipe) id: string) {
    return this.bookingService.complete(id);
  }

  @Post(':id/no-show')
  markNoShow(@Param('id', ParseUUIDPipe) id: string) {
    return this.bookingService.markNoShow(id);
  }

  @Delete(':id')
  delete(@Param('id', ParseUUIDPipe) id: string) {
    return this.bookingService.delete(id);
  }
}
