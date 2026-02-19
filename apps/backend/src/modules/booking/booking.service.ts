import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking, BookingStatus } from '../../entities/booking.entity';
import { Service } from '../../entities/service.entity';
import { TenantContextService } from '../tenant/tenant-context.service';

@Injectable()
export class BookingService {
  constructor(
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
    @InjectRepository(Service)
    private serviceRepository: Repository<Service>,
    private tenantContext: TenantContextService,
  ) {}

  private getTenantId(): string {
    const tenantId = this.tenantContext.getTenantId();
    if (!tenantId) {
      throw new Error('Tenant ID não encontrado no contexto');
    }
    return tenantId;
  }

  async findAll(filters?: {
    status?: BookingStatus;
    date?: string;
    citizenId?: string;
  }): Promise<Booking[]> {
    const tenantId = this.getTenantId();
    const query = this.bookingRepository
      .createQueryBuilder('booking')
      .where('booking.tenantId = :tenantId', { tenantId });

    if (filters?.status) {
      query.andWhere('booking.status = :status', { status: filters.status });
    }
    if (filters?.date) {
      query.andWhere('booking.date = :date', { date: filters.date });
    }
    if (filters?.citizenId) {
      query.andWhere('booking.citizenId = :citizenId', { citizenId: filters.citizenId });
    }

    return query.orderBy('booking.date', 'ASC').addOrderBy('booking.startTime', 'ASC').getMany();
  }

  async findOne(id: string): Promise<Booking> {
    const tenantId = this.getTenantId();
    const booking = await this.bookingRepository.findOne({
      where: { id, tenantId },
    });

    if (!booking) {
      throw new NotFoundException(`Agendamento não encontrado`);
    }

    return booking;
  }

  async findByProtocol(protocol: string): Promise<Booking> {
    const tenantId = this.getTenantId();
    const booking = await this.bookingRepository.findOne({
      where: { protocol, tenantId },
    });

    if (!booking) {
      throw new NotFoundException(`Agendamento não encontrado`);
    }

    return booking;
  }

  async findByCitizen(citizenId: string): Promise<Booking[]> {
    const tenantId = this.getTenantId();
    return this.bookingRepository.find({
      where: { tenantId, citizenId },
      order: { date: 'DESC', startTime: 'DESC' },
    });
  }

  async create(data: {
    citizenId: string;
    serviceId: string;
    unitId: string;
    date: string;
    startTime: string;
    endTime?: string;
    notes?: string;
  }): Promise<Booking> {
    const tenantId = this.getTenantId();

    // Buscar a duração do serviço
    const service = await this.serviceRepository.findOne({
      where: { id: data.serviceId, tenantId },
    });

    if (!service) {
      throw new NotFoundException('Serviço não encontrado');
    }

    // Calcular endTime baseado na duração do serviço se não fornecido
    let endTime = data.endTime;
    if (!endTime && data.startTime) {
      const [hours, minutes] = data.startTime.split(':').map(Number);
      const totalMinutes = hours * 60 + minutes + service.durationMinutes;
      const endHours = Math.floor(totalMinutes / 60);
      const endMinutes = totalMinutes % 60;
      endTime = `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
    }

    // Verificar se já existe agendamento para o mesmo horário
    const existing = await this.bookingRepository.findOne({
      where: {
        tenantId,
        unitId: data.unitId,
        date: data.date,
        startTime: data.startTime,
        status: BookingStatus.SCHEDULED,
      },
    });

    if (existing) {
      throw new ConflictException('Horário já está ocupado');
    }

    // Gerar protocolo único
    const protocol = await this.generateProtocol(tenantId);

    const booking = this.bookingRepository.create({
      ...data,
      endTime,
      tenantId,
      protocol,
      status: BookingStatus.SCHEDULED,
    });

    return this.bookingRepository.save(booking);
  }

  async update(
    id: string,
    data: {
      date?: string;
      startTime?: string;
      endTime?: string;
      notes?: string;
    },
  ): Promise<Booking> {
    const booking = await this.findOne(id);

    // Se estiver alterando horário, verificar disponibilidade
    if (data.date || data.startTime) {
      const newDate = data.date || booking.date;
      const newStartTime = data.startTime || booking.startTime;

      const existing = await this.bookingRepository.findOne({
        where: {
          tenantId: booking.tenantId,
          unitId: booking.unitId,
          date: newDate,
          startTime: newStartTime,
          status: BookingStatus.SCHEDULED,
        },
      });

      if (existing && existing.id !== id) {
        throw new ConflictException('Horário já está ocupado');
      }
    }

    Object.assign(booking, data);
    return this.bookingRepository.save(booking);
  }

  async cancel(id: string): Promise<Booking> {
    const booking = await this.findOne(id);

    if (booking.status === BookingStatus.CANCELLED) {
      throw new ConflictException('Agendamento já está cancelado');
    }

    if (booking.status === BookingStatus.COMPLETED) {
      throw new ConflictException('Agendamento já foi concluído');
    }

    booking.status = BookingStatus.CANCELLED;
    booking.cancelledAt = new Date();

    return this.bookingRepository.save(booking);
  }

  async checkIn(id: string): Promise<Booking> {
    const booking = await this.findOne(id);

    if (booking.status !== BookingStatus.SCHEDULED) {
      throw new ConflictException('Agendamento não está agendado');
    }

    booking.status = BookingStatus.CHECKED_IN;
    booking.checkedInAt = new Date();

    return this.bookingRepository.save(booking);
  }

  async complete(id: string): Promise<Booking> {
    const booking = await this.findOne(id);

    if (booking.status !== BookingStatus.CHECKED_IN) {
      throw new ConflictException('Agendamento precisa estar com check-in realizado');
    }

    booking.status = BookingStatus.COMPLETED;
    booking.completedAt = new Date();

    return this.bookingRepository.save(booking);
  }

  async markNoShow(id: string): Promise<Booking> {
    const booking = await this.findOne(id);

    if (booking.status !== BookingStatus.SCHEDULED) {
      throw new ConflictException('Agendamento não está agendado');
    }

    booking.status = BookingStatus.NO_SHOW;

    return this.bookingRepository.save(booking);
  }

  async delete(id: string): Promise<void> {
    const booking = await this.findOne(id);
    await this.bookingRepository.remove(booking);
  }

  async getAvailableSlots(
    unitId: string,
    date: string,
    serviceId: string,
    startHour: number = 8,
    endHour: number = 17,
    slotDuration: number = 30,
  ): Promise<string[]> {
    const tenantId = this.getTenantId();

    // Buscar agendamentos do dia
    const bookings = await this.bookingRepository.find({
      where: {
        tenantId,
        unitId,
        date,
        status: BookingStatus.SCHEDULED,
      },
    });

    const bookedSlots = bookings.map((b) => b.startTime);

    // Gerar todos os slots disponíveis
    const slots: string[] = [];
    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute = 0; minute < 60; minute += slotDuration) {
        const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        if (!bookedSlots.includes(time)) {
          slots.push(time);
        }
      }
    }

    return slots;
  }

  private async generateProtocol(tenantId: string): Promise<string> {
    const today = new Date();
    const year = today.getFullYear();
    const month = (today.getMonth() + 1).toString().padStart(2, '0');
    const day = today.getDate().toString().padStart(2, '0');

    // Contar agendamentos de hoje
    const count = await this.bookingRepository.count({
      where: {
        tenantId,
        date: `${year}-${month}-${day}`,
      },
    });

    const sequence = (count + 1).toString().padStart(4, '0');
    return `${year}${month}${day}${sequence}`;
  }
}
