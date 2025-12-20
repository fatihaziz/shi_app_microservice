'use client';

import useSWR from 'swr';
import { customerService } from '@/api';
import type { Customer } from '@/types';

export function useCustomers(search?: string) {
    const { data, error, isLoading, mutate } = useSWR(
        ['customers', search],
        () => customerService.getAll(search).then(res => res.data)
    );

    return {
        customers: data || [] as Customer[],
        isLoading,
        isError: error,
        mutate,
    };
}

export function useCustomer(id: string | null) {
    const { data, error, isLoading, mutate } = useSWR(
        id ? ['customer', id] : null,
        () => customerService.getById(id!).then(res => res.data)
    );

    return {
        customer: data,
        isLoading,
        isError: error,
        mutate,
    };
}

export function usePendingDeletions() {
    const { data, error, isLoading, mutate } = useSWR(
        'customers-pending-deletions',
        () => customerService.getPendingDeletions().then(res => res.data)
    );

    return {
        pendingCustomers: data || [] as Customer[],
        isLoading,
        isError: error,
        mutate,
    };
}
