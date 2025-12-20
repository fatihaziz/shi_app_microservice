import { operationsApi } from './axios';
import type {
    ApiResponse,
    Project,
    ProjectStatus,
    CreateProjectRequest,
    UpdateProjectRequest,
    UpdateScheduleRequest,
    ProjectFilters
} from '@/types';

export const projectService = {
    /**
     * GET /api/projects
     * Get all projects with optional filters
     */
    getAll: async (filters?: ProjectFilters): Promise<ApiResponse<Project[]>> => {
        const response = await operationsApi.get('/projects', { params: filters });
        return response.data;
    },

    /**
     * GET /api/projects/:id
     * Get project by ID with schedule and technicians
     */
    getById: async (id: string): Promise<ApiResponse<Project>> => {
        const response = await operationsApi.get(`/projects/${id}`);
        return response.data;
    },

    /**
     * POST /api/projects
     * Create new project
     */
    create: async (data: CreateProjectRequest): Promise<ApiResponse<Project>> => {
        const response = await operationsApi.post('/projects', data);
        return response.data;
    },

    /**
     * PUT /api/projects/:id
     * Update project basic info
     */
    update: async (id: string, data: UpdateProjectRequest): Promise<ApiResponse<Project>> => {
        const response = await operationsApi.put(`/projects/${id}`, data);
        return response.data;
    },

    /**
     * PUT /api/projects/:id/status
     * Update project status
     */
    updateStatus: async (id: string, status: ProjectStatus): Promise<ApiResponse<Project>> => {
        const response = await operationsApi.put(`/projects/${id}/status`, { status });
        return response.data;
    },

    /**
     * PUT /api/projects/:id/approval
     * Update project approval status (Admin only)
     */
    updateApproval: async (id: string, is_approved: boolean): Promise<ApiResponse<Project>> => {
        const response = await operationsApi.put(`/projects/${id}/approval`, { is_approved });
        return response.data;
    },

    /**
     * PUT /api/projects/:id/schedule
     * Update schedule and assign technicians
     */
    updateSchedule: async (id: string, data: UpdateScheduleRequest): Promise<ApiResponse<Project>> => {
        const response = await operationsApi.put(`/projects/${id}/schedule`, data);
        return response.data;
    },

    /**
     * DELETE /api/projects/:id
     * Request deletion (Project Manager only)
     */
    requestDelete: async (id: string): Promise<ApiResponse<null>> => {
        const response = await operationsApi.delete(`/projects/${id}`);
        return response.data;
    },

    /**
     * POST /api/projects/:id/approve-delete
     * Approve deletion (Admin only)
     */
    approveDelete: async (id: string): Promise<ApiResponse<null>> => {
        const response = await operationsApi.post(`/projects/${id}/approve-delete`);
        return response.data;
    },

    /**
     * POST /api/projects/:id/reject-delete
     * Reject deletion request (Admin only)
     */
    rejectDelete: async (id: string): Promise<ApiResponse<null>> => {
        const response = await operationsApi.post(`/projects/${id}/reject-delete`);
        return response.data;
    },

    /**
     * POST /api/projects/:id/force-delete
     * Force delete (Admin only, bypass approval)
     */
    forceDelete: async (id: string): Promise<ApiResponse<null>> => {
        const response = await operationsApi.post(`/projects/${id}/force-delete`);
        return response.data;
    },
};
