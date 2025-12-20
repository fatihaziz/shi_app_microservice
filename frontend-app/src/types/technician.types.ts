/**
 * Technician shift options
 */
export type TechnicianShift = 'morning' | 'afternoon';

/**
 * Technician availability status
 */
export type TechnicianAvailability = 'available' | 'busy';

/**
 * Technician entity
 */
export interface Technician {
    id: string; // Format: TECH000001
    name: string;
    specialty: string;
    shift: TechnicianShift;
    availability: TechnicianAvailability;
    created_at?: string;
    updated_at?: string;
    deleted_at?: string | null;
}

/**
 * Create technician request
 */
export interface CreateTechnicianRequest {
    name: string;
    specialty?: string;
    shift?: TechnicianShift;
    availability?: TechnicianAvailability;
}

/**
 * Update technician request
 */
export interface UpdateTechnicianRequest {
    name?: string;
    specialty?: string;
    shift?: TechnicianShift;
    availability?: TechnicianAvailability;
}

/**
 * Technician filters for listing
 */
export interface TechnicianFilters {
    search?: string;
    shift?: TechnicianShift;
    availability?: TechnicianAvailability;
}
