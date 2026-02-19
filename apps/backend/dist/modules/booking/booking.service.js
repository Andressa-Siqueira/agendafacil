"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BookingService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const booking_entity_1 = require("../../entities/booking.entity");
const service_entity_1 = require("../../entities/service.entity");
const tenant_context_service_1 = require("../tenant/tenant-context.service");
let BookingService = class BookingService {
    constructor(bookingRepository, serviceRepository, tenantContext) {
        this.bookingRepository = bookingRepository;
        this.serviceRepository = serviceRepository;
        this.tenantContext = tenantContext;
    }
    getTenantId() {
        const tenantId = this.tenantContext.getTenantId();
        if (!tenantId) {
            throw new Error('Tenant ID não encontrado no contexto');
        }
        return tenantId;
    }
    async findAll(filters) {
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
    async findOne(id) {
        const tenantId = this.getTenantId();
        const booking = await this.bookingRepository.findOne({
            where: { id, tenantId },
        });
        if (!booking) {
            throw new common_1.NotFoundException(`Agendamento não encontrado`);
        }
        return booking;
    }
    async findByProtocol(protocol) {
        const tenantId = this.getTenantId();
        const booking = await this.bookingRepository.findOne({
            where: { protocol, tenantId },
        });
        if (!booking) {
            throw new common_1.NotFoundException(`Agendamento não encontrado`);
        }
        return booking;
    }
    async findByCitizen(citizenId) {
        const tenantId = this.getTenantId();
        return this.bookingRepository.find({
            where: { tenantId, citizenId },
            order: { date: 'DESC', startTime: 'DESC' },
        });
    }
    async create(data) {
        const tenantId = this.getTenantId();
        const service = await this.serviceRepository.findOne({
            where: { id: data.serviceId, tenantId },
        });
        if (!service) {
            throw new common_1.NotFoundException('Serviço não encontrado');
        }
        let endTime = data.endTime;
        if (!endTime && data.startTime) {
            const [hours, minutes] = data.startTime.split(':').map(Number);
            const totalMinutes = hours * 60 + minutes + service.durationMinutes;
            const endHours = Math.floor(totalMinutes / 60);
            const endMinutes = totalMinutes % 60;
            endTime = `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
        }
        const existing = await this.bookingRepository.findOne({
            where: {
                tenantId,
                unitId: data.unitId,
                date: data.date,
                startTime: data.startTime,
                status: booking_entity_1.BookingStatus.SCHEDULED,
            },
        });
        if (existing) {
            throw new common_1.ConflictException('Horário já está ocupado');
        }
        const protocol = await this.generateProtocol(tenantId);
        const booking = this.bookingRepository.create({
            ...data,
            endTime,
            tenantId,
            protocol,
            status: booking_entity_1.BookingStatus.SCHEDULED,
        });
        return this.bookingRepository.save(booking);
    }
    async update(id, data) {
        const booking = await this.findOne(id);
        if (data.date || data.startTime) {
            const newDate = data.date || booking.date;
            const newStartTime = data.startTime || booking.startTime;
            const existing = await this.bookingRepository.findOne({
                where: {
                    tenantId: booking.tenantId,
                    unitId: booking.unitId,
                    date: newDate,
                    startTime: newStartTime,
                    status: booking_entity_1.BookingStatus.SCHEDULED,
                },
            });
            if (existing && existing.id !== id) {
                throw new common_1.ConflictException('Horário já está ocupado');
            }
        }
        Object.assign(booking, data);
        return this.bookingRepository.save(booking);
    }
    async cancel(id) {
        const booking = await this.findOne(id);
        if (booking.status === booking_entity_1.BookingStatus.CANCELLED) {
            throw new common_1.ConflictException('Agendamento já está cancelado');
        }
        if (booking.status === booking_entity_1.BookingStatus.COMPLETED) {
            throw new common_1.ConflictException('Agendamento já foi concluído');
        }
        booking.status = booking_entity_1.BookingStatus.CANCELLED;
        booking.cancelledAt = new Date();
        return this.bookingRepository.save(booking);
    }
    async checkIn(id) {
        const booking = await this.findOne(id);
        if (booking.status !== booking_entity_1.BookingStatus.SCHEDULED) {
            throw new common_1.ConflictException('Agendamento não está agendado');
        }
        booking.status = booking_entity_1.BookingStatus.CHECKED_IN;
        booking.checkedInAt = new Date();
        return this.bookingRepository.save(booking);
    }
    async complete(id) {
        const booking = await this.findOne(id);
        if (booking.status !== booking_entity_1.BookingStatus.CHECKED_IN) {
            throw new common_1.ConflictException('Agendamento precisa estar com check-in realizado');
        }
        booking.status = booking_entity_1.BookingStatus.COMPLETED;
        booking.completedAt = new Date();
        return this.bookingRepository.save(booking);
    }
    async markNoShow(id) {
        const booking = await this.findOne(id);
        if (booking.status !== booking_entity_1.BookingStatus.SCHEDULED) {
            throw new common_1.ConflictException('Agendamento não está agendado');
        }
        booking.status = booking_entity_1.BookingStatus.NO_SHOW;
        return this.bookingRepository.save(booking);
    }
    async delete(id) {
        const booking = await this.findOne(id);
        await this.bookingRepository.remove(booking);
    }
    async getAvailableSlots(unitId, date, serviceId, startHour = 8, endHour = 17, slotDuration = 30) {
        const tenantId = this.getTenantId();
        const bookings = await this.bookingRepository.find({
            where: {
                tenantId,
                unitId,
                date,
                status: booking_entity_1.BookingStatus.SCHEDULED,
            },
        });
        const bookedSlots = bookings.map((b) => b.startTime);
        const slots = [];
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
    async generateProtocol(tenantId) {
        const today = new Date();
        const year = today.getFullYear();
        const month = (today.getMonth() + 1).toString().padStart(2, '0');
        const day = today.getDate().toString().padStart(2, '0');
        const count = await this.bookingRepository.count({
            where: {
                tenantId,
                date: `${year}-${month}-${day}`,
            },
        });
        const sequence = (count + 1).toString().padStart(4, '0');
        return `${year}${month}${day}${sequence}`;
    }
};
exports.BookingService = BookingService;
exports.BookingService = BookingService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(booking_entity_1.Booking)),
    __param(1, (0, typeorm_1.InjectRepository)(service_entity_1.Service)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        tenant_context_service_1.TenantContextService])
], BookingService);
//# sourceMappingURL=booking.service.js.map