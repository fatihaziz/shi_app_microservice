/**
 * Deletion status for entities with approval workflow
 */
export type DeletionStatus = 'NONE' | 'PENDING_APPROVAL';

/**
 * Customer entity
 */
export interface Customer {
    id: string; // Format: CUST000001
    name: string;
    address: string;
    phone: string;
    deletion_status: DeletionStatus;
    created_at?: string;
    updated_at?: string;
    deleted_at?: string | null;
}

/**
 * Create customer request
 */
export interface CreateCustomerRequest {
    name: string;
    address: string;
    phone: string;
}

/**
 * Update customer request
 */
export interface UpdateCustomerRequest {
    name?: string;
    address?: string;
    phone?: string;
}

/**
 * Customer filters for listing
 */
export interface CustomerFilters {
    search?: string;
}
