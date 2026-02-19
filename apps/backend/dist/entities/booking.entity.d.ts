import { Tenant } from './tenant.entity';
import { User } from './user.entity';
export declare enum BookingStatus {
    SCHEDULED = "SCHEDULED",
    CHECKED_IN = "CHECKED_IN",
    COMPLETED = "COMPLETED",
    NO_SHOW = "NO_SHOW",
    CANCELLED = "CANCELLED",
    RESCHEDULED = "RESCHEDULED"
}
export declare class Booking {
    id: string;
    tenantId: string;
    tenant: Tenant;
    citizenId: string;
    citizen: User;
    serviceId: string;
    unitId: string;
    resourceId: string;
    protocol: string;
    date: string;
    startTime: string;
    endTime: string;
    status: BookingStatus;
    notes: string;
    cancelledAt: Date;
    checkedInAt: Date;
    completedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}
