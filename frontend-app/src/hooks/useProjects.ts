'use client';

import useSWR from 'swr';
import { projectService } from '@/api';
import type { Project, ProjectFilters, ProjectStats } from '@/types';

export function useProjects(filters?: ProjectFilters) {
    const { data, error, isLoading, mutate } = useSWR(
        ['projects', filters],
        () => projectService.getAll(filters).then(res => res.data)
    );

    return {
        projects: data || [] as Project[],
        isLoading,
        isError: error,
        mutate,
    };
}

export function useProject(id: string | null) {
    const { data, error, isLoading, mutate } = useSWR(
        id ? ['project', id] : null,
        () => projectService.getById(id!).then(res => res.data)
    );

    return {
        project: data,
        isLoading,
        isError: error,
        mutate,
    };
}

export function useTodayProjects() {
    // Fetch projects that are scheduled for today
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

    const { data, error, isLoading, mutate } = useSWR(
        ['projects', 'today'],
        () => projectService.getAll({ status: 'SCHEDULED' }).then(res => {
            // Filter client-side for today's projects
            // In a real app, backend would handle this filter
            return res.data.filter(p => {
                if (!p.schedule?.start_at) return false;
                const startDate = p.schedule.start_at.split('T')[0];
                return startDate === today;
            });
        })
    );

    return {
        projects: data || [] as Project[],
        isLoading,
        isError: error,
        mutate,
    };
}

export function useProjectStats(): { stats: ProjectStats; projects: Project[]; isLoading: boolean; isError: Error | undefined } {
    const { projects, isLoading, isError } = useProjects();

    const stats: ProjectStats = {
        total: projects.length,
        draft: projects.filter(p => p.status === 'DRAFT').length,
        pending_schedule: projects.filter(p => p.status === 'PENDING_SCHEDULE').length,
        scheduled: projects.filter(p => p.status === 'SCHEDULED').length,
        in_progress: projects.filter(p => p.status === 'IN_PROGRESS').length,
        completed: projects.filter(p => p.status === 'COMPLETED').length,
        cancelled: projects.filter(p => p.status === 'CANCELLED').length,
        pending_approval: projects.filter(p => !p.is_approved).length,
    };

    return {
        stats,
        projects,
        isLoading,
        isError,
    };
}

export function usePendingProjectDeletions() {
    const { projects, isLoading, isError, mutate } = useProjects();

    const pendingProjects = projects.filter(p => p.deletion_status === 'PENDING_APPROVAL');

    return {
        pendingProjects,
        isLoading,
        isError,
        mutate,
    };
}
