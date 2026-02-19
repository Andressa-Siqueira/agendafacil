import { BookingService } from './booking.service';
import { BookingStatus } from '../../entities/booking.entity';
export declare class BookingController {
    private bookingService;
    constructor(bookingService: BookingService);
    findAll(status?: BookingStatus, date?: string, citizenId?: string): Promise<import("../../entities/booking.entity").Booking[]>;
    findMyBookings(citizenId: string): Promise<import("../../entities/booking.entity").Booking[]>;
    findByProtocol(protocol: string): Promise<import("../../entities/booking.entity").Booking>;
    getAvailableSlots(unitId: string, date: string, serviceId: string): Promise<string[]>;
    findOne(id: string): Promise<import("../../entities/booking.entity").Booking>;
    create(data: {
        citizenId: string;
        serviceId: string;
        unitId: string;
        date: string;
        startTime: string;
        endTime: string;
        notes?: string;
    }): Promise<import("../../entities/booking.entity").Booking>;
    update(id: string, data: {
        date?: string;
        startTime?: string;
        endTime?: string;
        notes?: string;
    }): Promise<import("../../entities/booking.entity").Booking>;
    cancel(id: string): Promise<import("../../entities/booking.entity").Booking>;
    checkIn(id: string): Promise<import("../../entities/booking.entity").Booking>;
    complete(id: string): Promise<import("../../entities/booking.entity").Booking>;
    markNoShow(id: string): Promise<import("../../entities/booking.entity").Booking>;
    delete(id: string): Promise<void>;
}
