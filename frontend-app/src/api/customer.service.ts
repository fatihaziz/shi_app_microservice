import { resourceApi } from './axios';
import type {
    ApiResponse,
    Customer,
    CreateCustomerRequest,
    UpdateCustomerRequest
} from '@/types';

export const customerService = {
    /**
     * GET /api/customers
     * Get all customers (exclude deleted & pending)
     */
    getAll: async (search?: string): Promise<ApiResponse<Customer[]>> => {
        const params = search ? { search } : {};
        const response = await resourceApi.get('/customers', { params });
        return response.data;
    },

    /**
     * GET /api/customers/:id
     * Get customer by ID
     */
    getById: async (id: string): Promise<ApiResponse<Customer>> => {
        const response = await resourceApi.get(`/customers/${id}`);
        return response.data;
    },

    /**
     * POST /api/customers
     * Create new customer
     */
    create: async (data: CreateCustomerRequest): Promise<ApiResponse<Customer>> => {
        const response = await resourceApi.post('/customers', data);
        return response.data;
    },

    /**
     * PUT /api/customers/:id
     * Update customer
     */
    update: async (id: string, data: UpdateCustomerRequest): Promise<ApiResponse<Customer>> => {
        const response = await resourceApi.put(`/customers/${id}`, data);
        return response.data;
    },

    /**
     * DELETE /api/customers/:id
     * Request deletion (Project Manager only)
     */
    requestDelete: async (id: string): Promise<ApiResponse<null>> => {
        const response = await resourceApi.delete(`/customers/${id}`);
        return response.data;
    },

    /**
     * GET /api/customers/pending/deletions
     * Get customers pending deletion (Admin only)
     */
    getPendingDeletions: async (): Promise<ApiResponse<Customer[]>> => {
        const response = await resourceApi.get('/customers/pending/deletions');
        return response.data;
    },

    /**
     * POST /api/customers/:id/approve-delete
     * Approve deletion (Admin only)
     */
    approveDelete: async (id: string): Promise<ApiResponse<null>> => {
        const response = await resourceApi.post(`/customers/${id}/approve-delete`);
        return response.data;
    },

    /**
     * POST /api/customers/:id/reject-delete
     * Reject deletion (Admin only)
     */
    rejectDelete: async (id: string): Promise<ApiResponse<null>> => {
        const response = await resourceApi.post(`/customers/${id}/reject-delete`);
        return response.data;
    },

    /**
     * POST /api/customers/:id/force-delete
     * Force delete (Admin only, bypass approval)
     */
    forceDelete: async (id: string): Promise<ApiResponse<null>> => {
        const response = await resourceApi.post(`/customers/${id}/force-delete`);
        return response.data;
    },
};
