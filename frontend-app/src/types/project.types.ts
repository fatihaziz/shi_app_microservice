import { DeletionStatus } from './customer.types';

/**
 * Project status options
 */
export type ProjectStatus =
    | 'DRAFT'
    | 'PENDING_SCHEDULE'
    | 'SCHEDULED'
    | 'IN_PROGRESS'
    | 'COMPLETED'
    | 'CANCELLED';

/**
 * Schedule entity
 */
export interface Schedule {
    id: number;
    project_id: string;
    start_at: string; // ISO datetime
    end_at: string;   // ISO datetime
    note?: string;
    created_at?: string;
    updated_at?: string;
}

/**
 * Project-Technician relationship
 */
export interface ProjectTechnician {
    id: number;
    project_id: string;
    technician_id: string;
    created_at?: string;
}

/**
 * Project entity
 */
export interface Project {
    id: string; // Format: PROJ000001
    customer_id: string;
    title: string;
    description?: string;
    location: string;
    status: ProjectStatus;
    is_approved: boolean;
    deletion_status: DeletionStatus;
    created_at: string;
    updated_at?: string;
    deleted_at?: string | null;

    // Relations (included in API responses)
    schedule?: Schedule;
    technicians?: ProjectTechnician[];

    // Derived fields (for display convenience)
    customer_name?: string;
}

/**
 * Create project request
 */
export interface CreateProjectRequest {
    customer_id: string;
    title: string;
    description?: string;
    location: string;
}

/**
 * Update project request
 */
export interface UpdateProjectRequest {
    title?: string;
    description?: string;
    location?: string;
}

/**
 * Update project schedule request
 */
export interface UpdateScheduleRequest {
    start_at: string; // ISO datetime
    end_at: string;   // ISO datetime
    note?: string;
    technician_ids?: string[];
}

/**
 * Project filters for listing
 */
export interface ProjectFilters {
    status?: ProjectStatus;
    is_approved?: boolean;
    search?: string;
}

/**
 * Project statistics
 */
export interface ProjectStats {
    total: number;
    draft: number;
    pending_schedule: number;
    scheduled: number;
    in_progress: number;
    completed: number;
    cancelled: number;
    pending_approval: number;
}
