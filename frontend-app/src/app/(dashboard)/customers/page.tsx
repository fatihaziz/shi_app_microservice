'use client';

import { useCustomers, usePendingDeletions, useAuth } from '@/hooks';
import { customerService } from '@/api';
import { DataTable, FilterPanel } from '@/components/ui';
import type { Column, FilterConfig, FilterValues } from '@/components/ui';
import { Customer } from '@/types';
import { Plus, Search, Trash2, Phone, MapPin, AlertTriangle, Edit, CheckCircle, XCircle } from 'lucide-react';
import { useState, useMemo } from 'react';

import { CustomerModal, ConfirmModal } from '@/components/modals';

// Filter configuration for customers
const CUSTOMER_FILTERS: FilterConfig[] = [
    {
        key: 'deletion_status',
        label: 'Status',
        type: 'select',
        options: [
            { value: 'ACTIVE', label: 'Active' },
            { value: 'PENDING_APPROVAL', label: 'Pending Deletion' },
        ]
    },
];

// Action Cell Component
function CustomerActions({
    customer,
    onEdit,
    onDelete,
    isAdmin
}: {
    customer: Customer;
    onEdit: () => void;
    onDelete: () => void;
    isAdmin: boolean;
}) {
    const isPending = customer.deletion_status === 'PENDING_APPROVAL';

    return (
        <div className="flex items-center justify-end gap-2">
            {isPending && (
                <span className="text-xs text-red-500 flex items-center gap-1 bg-red-50 px-2 py-1 rounded-full border border-red-100">
                    <AlertTriangle size={12} />
                    Pending
                </span>
            )}
            <button
                onClick={onEdit}
                className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
            >
                <Edit size={14} />
                Edit
            </button>
            {!isPending && (
                <button
                    onClick={onDelete}
                    className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                    title={isAdmin ? "Permanently delete customer" : "Request customer deletion"}
                >
                    <Trash2 size={14} />
                    Delete
                </button>
            )}
        </div>
    );
}

// Pending Deletion Card (for Admin)
function PendingDeletionCard({
    customer,
    onApprove,
    onReject
}: {
    customer: Customer;
    onApprove: () => void;
    onReject: () => void;
}) {
    return (
        <div className="flex items-center justify-between p-4 bg-amber-50 rounded-lg border border-amber-200">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 rounded-full">
                    <AlertTriangle size={18} className="text-amber-600" />
                </div>
                <div>
                    <p className="font-medium text-gray-900">{customer.name}</p>
                    <p className="text-sm text-gray-500">{customer.id} • {customer.phone}</p>
                </div>
            </div>
            <div className="flex items-center gap-2">
                <button
                    onClick={onApprove}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-green-700 bg-green-100 hover:bg-green-200 rounded-lg transition-colors"
                >
                    <CheckCircle size={14} />
                    Approve
                </button>
                <button
                    onClick={onReject}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-red-700 bg-red-100 hover:bg-red-200 rounded-lg transition-colors"
                >
                    <XCircle size={14} />
                    Reject
                </button>
            </div>
        </div>
    );
}

export default function CustomersPage() {
    const { user } = useAuth();
    const { customers, isLoading, mutate } = useCustomers();
    const { pendingCustomers, mutate: mutatePending } = usePendingDeletions();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterValues, setFilterValues] = useState<FilterValues>({});

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

    // Confirm modal state
    const [confirmModal, setConfirmModal] = useState<{
        isOpen: boolean;
        type: 'delete' | 'approve' | 'reject';
        customer: Customer | null;
    }>({ isOpen: false, type: 'delete', customer: null });
    const [isProcessing, setIsProcessing] = useState(false);

    const isAdmin = user?.role === 'admin';

    // Apply filters - exclude pending deletion from main list
    const filteredCustomers = useMemo(() => {
        return customers.filter(c => {
            // Exclude pending deletions from main list (shown separately)
            if (c.deletion_status === 'PENDING_APPROVAL') return false;

            // Status filter
            if (filterValues.deletion_status && c.deletion_status !== filterValues.deletion_status) return false;

            return true;
        });
    }, [customers, filterValues]);

    // Define table columns
    const columns: Column<Customer>[] = [
        {
            key: 'name',
            label: 'Customer',
            sortable: true,
            render: (customer) => (
                <div>
                    <div className="font-medium text-gray-800">{customer.name}</div>
                    <div className="text-xs text-gray-400">{customer.id}</div>
                </div>
            )
        },
        {
            key: 'address',
            label: 'Address',
            sortable: true,
            render: (customer) => (
                <div className="flex items-center gap-1 text-sm text-gray-600">
                    <MapPin size={14} className="text-gray-400 flex-shrink-0" />
                    <span className="truncate max-w-[200px]">{customer.address}</span>
                </div>
            )
        },
        {
            key: 'phone',
            label: 'Phone',
            sortable: true,
            render: (customer) => (
                <div className="flex items-center gap-1 text-sm text-gray-600">
                    <Phone size={14} className="text-gray-400" />
                    {customer.phone}
                </div>
            )
        },
        {
            key: 'actions',
            label: '',
            sortable: false,
            className: 'w-auto',
            render: (customer) => (
                <CustomerActions
                    customer={customer}
                    onEdit={() => handleEdit(customer)}
                    onDelete={() => handleRequestDelete(customer)}
                    isAdmin={isAdmin}
                />
            )
        },
    ];

    const handleRefresh = () => {
        mutate();
        mutatePending();
    };

    const handleAdd = () => {
        setSelectedCustomer(null);
        setIsModalOpen(true);
    };

    const handleEdit = (customer: Customer) => {
        setSelectedCustomer(customer);
        setIsModalOpen(true);
    };

    const handleRequestDelete = (customer: Customer) => {
        setConfirmModal({ isOpen: true, type: 'delete', customer });
    };

    const handleApproveDelete = (customer: Customer) => {
        setConfirmModal({ isOpen: true, type: 'approve', customer });
    };

    const handleRejectDelete = (customer: Customer) => {
        setConfirmModal({ isOpen: true, type: 'reject', customer });
    };

    const handleConfirmAction = async () => {
        if (!confirmModal.customer) return;
        setIsProcessing(true);
        try {
            if (confirmModal.type === 'delete') {
                if (isAdmin) {
                    await customerService.forceDelete(confirmModal.customer.id);
                } else {
                    await customerService.requestDelete(confirmModal.customer.id);
                }
            } else if (confirmModal.type === 'approve') {
                await customerService.approveDelete(confirmModal.customer.id);
            } else {
                await customerService.rejectDelete(confirmModal.customer.id);
            }
            handleRefresh();
        } catch (error) {
            console.error('Failed action:', error);
        } finally {
            setIsProcessing(false);
            setConfirmModal({ isOpen: false, type: 'delete', customer: null });
        }
    };

    const handleSuccess = () => {
        handleRefresh();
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
                    <h1 className="text-2xl font-bold text-gray-800">Customers</h1>
                    <p className="text-gray-500 text-sm mt-1">{customers.length} customers total</p>
                </div>
                <button
                    onClick={handleAdd}
                    className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium shadow-sm transition-colors"
                >
                    <Plus size={18} />
                    Add Customer
                </button>
            </div>

            {/* Pending Deletions Section (Admin Only) */}
            {isAdmin && pendingCustomers.length > 0 && (
                <div className="bg-white p-4 rounded-xl shadow-sm border border-amber-200">
                    <h2 className="text-sm font-semibold text-amber-700 mb-3 flex items-center gap-2">
                        <AlertTriangle size={16} />
                        Pending Deletion Requests ({pendingCustomers.length})
                    </h2>
                    <div className="space-y-3">
                        {pendingCustomers.map(customer => (
                            <PendingDeletionCard
                                key={customer.id}
                                customer={customer}
                                onApprove={() => handleApproveDelete(customer)}
                                onReject={() => handleRejectDelete(customer)}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* Search Bar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                        type="text"
                        placeholder="Search customers by name or phone..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                </div>
            </div>

            {/* Advanced Filters */}
            <FilterPanel
                filters={CUSTOMER_FILTERS}
                values={filterValues}
                onChange={setFilterValues}
                onReset={handleResetFilters}
            />

            {/* Customers Table with DataTable */}
            <DataTable
                data={filteredCustomers}
                columns={columns}
                keyExtractor={(customer) => customer.id}
                searchTerm={searchTerm}
                searchKeys={['name', 'phone', 'address']}
                pageSize={10}
                pageSizeOptions={[10, 25, 50]}
                isLoading={isLoading}
                loadingMessage="Loading customers..."
                emptyMessage={searchTerm || Object.keys(filterValues).length > 0
                    ? 'No customers match your filters'
                    : 'No customers yet. Add one to get started!'}
            />

            {/* Customer Modal */}
            <CustomerModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                customer={selectedCustomer}
                onSuccess={handleSuccess}
            />

            {/* Confirm Modal */}
            <ConfirmModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal({ isOpen: false, type: 'delete', customer: null })}
                onConfirm={handleConfirmAction}
                type={confirmModal.type === 'reject' ? 'warning' : 'danger'}
                title={
                    confirmModal.type === 'delete' ? (isAdmin ? 'Delete Customer Permanently' : 'Request Deletion') :
                        confirmModal.type === 'approve' ? 'Confirm Permanent Delete' :
                            'Cancel Deletion Request'
                }
                message={
                    confirmModal.type === 'delete'
                        ? (isAdmin
                            ? `Are you sure you want to permanently delete "${confirmModal.customer?.name}"? This action cannot be undone.`
                            : `Request deletion for "${confirmModal.customer?.name}"? An admin will need to approve.`) :
                        confirmModal.type === 'approve'
                            ? `Are you sure you want to permanently delete "${confirmModal.customer?.name}"? This action cannot be undone.` :
                            `Cancel deletion request for "${confirmModal.customer?.name}"?`
                }
                confirmText={
                    confirmModal.type === 'delete' ? (isAdmin ? 'Delete Permanently' : 'Request Delete') :
                        confirmModal.type === 'approve' ? 'Delete Permanently' :
                            'Cancel Request'
                }
                isLoading={isProcessing}
            />
        </div>
    );
}
