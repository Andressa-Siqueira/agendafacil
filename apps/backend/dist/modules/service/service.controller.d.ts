import { ServiceService } from './service.service';
export declare class ServiceController {
    private serviceService;
    constructor(serviceService: ServiceService);
    findAll(): Promise<import("../../entities/service.entity").Service[]>;
    findOne(id: string): Promise<import("../../entities/service.entity").Service | null>;
    create(data: {
        name: string;
        description?: string;
        durationMinutes: number;
        capacityPerSlot: number;
        requiredDocs?: string[];
        active?: boolean;
    }): Promise<import("../../entities/service.entity").Service>;
    update(id: string, data: {
        name?: string;
        description?: string;
        durationMinutes?: number;
        capacityPerSlot?: number;
        requiredDocs?: string[];
        active?: boolean;
    }): Promise<import("../../entities/service.entity").Service | null>;
    delete(id: string): Promise<void>;
}
