import { UnitService } from './unit.service';
export declare class UnitController {
    private unitService;
    constructor(unitService: UnitService);
    findAll(): Promise<import("../../entities/unit.entity").Unit[]>;
    findOne(id: string): Promise<import("../../entities/unit.entity").Unit | null>;
    create(data: {
        name: string;
        address?: string;
        timezone?: string;
        active?: boolean;
    }): Promise<import("../../entities/unit.entity").Unit>;
    update(id: string, data: {
        name?: string;
        address?: string;
        timezone?: string;
        active?: boolean;
    }): Promise<import("../../entities/unit.entity").Unit | null>;
    delete(id: string): Promise<void>;
}
