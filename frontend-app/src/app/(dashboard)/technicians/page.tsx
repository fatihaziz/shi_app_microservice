'use client';

import { useTechnicians, useAuth } from '@/hooks';
import { technicianService } from '@/api';
import { DataTable, FilterPanel } from '@/components/ui';
import type { Column, FilterConfig, FilterValues } from '@/components/ui';
import { Technician } from '@/types';
import { Plus, Search, Trash2, Edit, Wrench, Clock, Circle } from 'lucide-react';
import { useState, useMemo } from 'react';
import { cn } from '@/lib/utils';

import { TechnicianModal, ConfirmModal } from '@/components/modals';

// Filter configuration for technicians
const TECHNICIAN_FILTERS: FilterConfig[] = [
    {
        key: 'shift',
        label: 'Shift',
        type: 'select',
        options: [
            { value: 'morning', label: 'Morning' },
            { value: 'afternoon', label: 'Afternoon' },
        ]
    },
    {
        key: 'availability',
        label: 'Availability',
        type: 'select',
        options: [
            { value: 'available', label: 'Available' },
            { value: 'busy', label: 'Busy' },
        ]
    },
];

// Action Cell Component
function TechnicianActions({
    onEdit,
    onDelete,
    isAdmin
}: {
    onEdit: () => void;
    onDelete: () => void;
    isAdmin: boolean;
}) {
    return (
        <div className="flex items-center justify-end gap-2">
            <button
                onClick={onEdit}
                className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
            >
                <Edit size={14} />
                Edit
            </button>
            {/* Delete button only for Admin (hard delete) */}
            {isAdmin && (
                <button
                    onClick={onDelete}
                    className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                >
                    <Trash2 size={14} />
                    Delete
                </button>
            )}
        </div>
    );
}

export default function TechniciansPage() {
    const { user } = useAuth();
    const { technicians, isLoading, mutate } = useTechnicians();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterValues, setFilterValues] = useState<FilterValues>({});

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedTechnician, setSelectedTechnician] = useState<Technician | null>(null);

    // Confirm modal state
    const [confirmModal, setConfirmModal] = useState<{
        isOpen: boolean;
        technician: Technician | null;
    }>({ isOpen: false, technician: null });
    const [isProcessing, setIsProcessing] = useState(false);

    // Apply filters
    const filteredTechnicians = useMemo(() => {
        return technicians.filter(t => {
            // Shift filter
            if (filterValues.shift && t.shift !== filterValues.shift) return false;

            // Availability filter
            if (filterValues.availability && t.availability !== filterValues.availability) return false;

            return true;
        });
    }, [technicians, filterValues]);

    // Stats
    const stats = {
        total: technicians.length,
        available: technicians.filter(t => t.availability === 'available').length,
        morning: technicians.filter(t => t.shift === 'morning').length,
        afternoon: technicians.filter(t => t.shift === 'afternoon').length,
    };

    // Define table columns
    const columns: Column<Technician>[] = [
        {
            key: 'name',
            label: 'Technician',
            sortable: true,
            render: (technician) => (
                <div className="flex items-center gap-3">
                    <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white",
                        technician.availability === 'available' ? "bg-green-500" : "bg-gray-400"
                    )}>
                        {technician.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <div className="font-medium text-gray-800">{technician.name}</div>
                        <div className="text-xs text-gray-400">{technician.id}</div>
                    </div>
                </div>
            )
        },
        {
            key: 'specialty',
            label: 'Specialty',
            sortable: true,
            render: (technician) => (
                <div className="flex items-center gap-1 text-sm text-gray-600">
                    <Wrench size={14} className="text-gray-400" />
                    <span>{technician.specialty || 'General'}</span>
                </div>
            )
        },
        {
            key: 'shift',
            label: 'Shift',
            sortable: true,
            render: (technician) => (
                <div className="flex items-center gap-1 text-sm">
                    <Clock size={14} className="text-gray-400" />
                    <span className={cn(
                        "px-2 py-0.5 rounded text-xs font-medium",
                        technician.shift === 'morning' ? "bg-amber-100 text-amber-700" : "bg-blue-100 text-blue-700"
                    )}>
                        {technician.shift === 'morning' ? 'Morning' : 'Afternoon'}
                    </span>
                </div>
            )
        },
        {
            key: 'availability',
            label: 'Status',
            sortable: true,
            render: (technician) => (
                <div className="flex items-center gap-1.5 text-sm">
                    <Circle size={8} className={cn(
                        "fill-current",
                        technician.availability === 'available' ? "text-green-500" : "text-gray-400"
                    )} />
                    <span className={cn(
                        technician.availability === 'available' ? "text-green-600" : "text-gray-500"
                    )}>
                        {technician.availability === 'available' ? 'Available' : 'Busy'}
                    </span>
                </div>
            )
        },
        {
            key: 'actions',
            label: '',
            sortable: false,
            className: 'w-20',
            render: (technician) => (
                <TechnicianActions
                    onEdit={() => handleEdit(technician)}
                    onDelete={() => handleDelete(technician)}
                    isAdmin={user?.role === 'admin'}
                />
            )
        },
    ];

    const handleAdd = () => {
        setSelectedTechnician(null);
        setIsModalOpen(true);
    };

    const handleEdit = (technician: Technician) => {
        setSelectedTechnician(technician);
        setIsModalOpen(true);
    };

    const handleDelete = (technician: Technician) => {
        setConfirmModal({ isOpen: true, technician });
    };

    const handleConfirmDelete = async () => {
        if (!confirmModal.technician) return;
        setIsProcessing(true);
        try {
            await technicianService.delete(confirmModal.technician.id);
            mutate();
        } catch (error) {
            console.error('Failed to delete:', error);
        } finally {
            setIsProcessing(false);
            setConfirmModal({ isOpen: false, technician: null });
        }
    };

    const handleSuccess = () => {
        mutate();
        setIsModalOpen(false);
    };

    const handleResetFilters = () => {
        setFilterValues({});
        setSearchTerm('');
    };

    return (
        <div className="w-full px-6 space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Technicians</h1>
                    <p className="text-gray-500 text-sm mt-1">
                        {stats.total} technicians • {stats.available} available
                    </p>
                </div>
                <button
                    onClick={handleAdd}
                    className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium shadow-sm transition-colors"
                >
                    <Plus size={18} />
                    Add Technician
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <div className="text-2xl font-bold text-gray-800">{stats.total}</div>
                    <div className="text-sm text-gray-500">Total</div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-green-100">
                    <div className="text-2xl font-bold text-green-600">{stats.available}</div>
                    <div className="text-sm text-gray-500">Available</div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-amber-100">
                    <div className="text-2xl font-bold text-amber-600">{stats.morning}</div>
                    <div className="text-sm text-gray-500">Morning Shift</div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-blue-100">
                    <div className="text-2xl font-bold text-blue-600">{stats.afternoon}</div>
                    <div className="text-sm text-gray-500">Afternoon Shift</div>
                </div>
            </div>

            {/* Search Bar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                        type="text"
                        placeholder="Search technicians by name or specialty..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                </div>
            </div>

            {/* Advanced Filters */}
            <FilterPanel
                filters={TECHNICIAN_FILTERS}
                values={filterValues}
                onChange={setFilterValues}
                onReset={handleResetFilters}
            />

            {/* Technicians Table with DataTable */}
            <DataTable
                data={filteredTechnicians}
                columns={columns}
                keyExtractor={(technician) => technician.id}
                searchTerm={searchTerm}
                searchKeys={['name', 'specialty']}
                pageSize={10}
                pageSizeOptions={[10, 25, 50]}
                isLoading={isLoading}
                loadingMessage="Loading technicians..."
                emptyMessage={searchTerm || Object.keys(filterValues).length > 0
                    ? 'No technicians match your filters'
                    : 'No technicians yet. Add one to get started!'}
            />

            {/* Technician Modal */}
            <TechnicianModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                technician={selectedTechnician}
                onSuccess={handleSuccess}
            />

            {/* Confirm Delete Modal */}
            <ConfirmModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal({ isOpen: false, technician: null })}
                onConfirm={handleConfirmDelete}
                type="danger"
                title="Delete Technician"
                message={`Are you sure you want to delete "${confirmModal.technician?.name}"? This action cannot be undone.`}
                confirmText="Delete"
                isLoading={isProcessing}
            />
        </div>
    );
}
