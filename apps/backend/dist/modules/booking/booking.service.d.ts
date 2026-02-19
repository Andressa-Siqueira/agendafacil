import { Repository } from 'typeorm';
import { Booking, BookingStatus } from '../../entities/booking.entity';
import { Service } from '../../entities/service.entity';
import { TenantContextService } from '../tenant/tenant-context.service';
export declare class BookingService {
    private bookingRepository;
    private serviceRepository;
    private tenantContext;
    constructor(bookingRepository: Repository<Booking>, serviceRepository: Repository<Service>, tenantContext: TenantContextService);
    private getTenantId;
    findAll(filters?: {
        status?: BookingStatus;
        date?: string;
        citizenId?: string;
    }): Promise<Booking[]>;
    findOne(id: string): Promise<Booking>;
    findByProtocol(protocol: string): Promise<Booking>;
    findByCitizen(citizenId: string): Promise<Booking[]>;
    create(data: {
        citizenId: string;
        serviceId: string;
        unitId: string;
        date: string;
        startTime: string;
        endTime?: string;
        notes?: string;
    }): Promise<Booking>;
    update(id: string, data: {
        date?: string;
        startTime?: string;
        endTime?: string;
        notes?: string;
    }): Promise<Booking>;
    cancel(id: string): Promise<Booking>;
    checkIn(id: string): Promise<Booking>;
    complete(id: string): Promise<Booking>;
    markNoShow(id: string): Promise<Booking>;
    delete(id: string): Promise<void>;
    getAvailableSlots(unitId: string, date: string, serviceId: string, startHour?: number, endHour?: number, slotDuration?: number): Promise<string[]>;
    private generateProtocol;
}
