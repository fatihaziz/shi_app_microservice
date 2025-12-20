'use client';

import useSWR from 'swr';
import { technicianService } from '@/api';
import type { Technician, TechnicianFilters } from '@/types';

export function useTechnicians(filters?: TechnicianFilters) {
    const { data, error, isLoading, mutate } = useSWR(
        ['technicians', filters],
        () => technicianService.getAll(filters).then(res => res.data)
    );

    return {
        technicians: data || [] as Technician[],
        isLoading,
        isError: error,
        mutate,
    };
}

export function useTechnician(id: string | null) {
    const { data, error, isLoading, mutate } = useSWR(
        id ? ['technician', id] : null,
        () => technicianService.getById(id!).then(res => res.data)
    );

    return {
        technician: data,
        isLoading,
        isError: error,
        mutate,
    };
}

export function useAvailableTechnicians() {
    const { data, error, isLoading, mutate } = useSWR(
        ['technicians', { availability: 'available' }],
        () => technicianService.getAll({ availability: 'available' }).then(res => res.data)
    );

    return {
        technicians: data || [] as Technician[],
        isLoading,
        isError: error,
        mutate,
    };
}
