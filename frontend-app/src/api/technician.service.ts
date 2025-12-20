import { resourceApi } from './axios';
import type {
    ApiResponse,
    Technician,
    CreateTechnicianRequest,
    UpdateTechnicianRequest,
    TechnicianFilters
} from '@/types';

export const technicianService = {
    /**
     * GET /api/technicians
     * Get all technicians with optional filters
     */
    getAll: async (filters?: TechnicianFilters): Promise<ApiResponse<Technician[]>> => {
        const response = await resourceApi.get('/technicians', { params: filters });
        return response.data;
    },

    /**
     * GET /api/technicians/:id
     * Get technician by ID
     */
    getById: async (id: string): Promise<ApiResponse<Technician>> => {
        const response = await resourceApi.get(`/technicians/${id}`);
        return response.data;
    },

    /**
     * POST /api/technicians
     * Create new technician
     */
    create: async (data: CreateTechnicianRequest): Promise<ApiResponse<Technician>> => {
        const response = await resourceApi.post('/technicians', data);
        return response.data;
    },

    /**
     * PUT /api/technicians/:id
     * Update technician
     */
    update: async (id: string, data: UpdateTechnicianRequest): Promise<ApiResponse<Technician>> => {
        const response = await resourceApi.put(`/technicians/${id}`, data);
        return response.data;
    },

    /**
     * DELETE /api/technicians/:id
     * Delete technician (Admin only, soft delete)
     */
    delete: async (id: string): Promise<ApiResponse<null>> => {
        const response = await resourceApi.delete(`/technicians/${id}`);
        return response.data;
    },
};
