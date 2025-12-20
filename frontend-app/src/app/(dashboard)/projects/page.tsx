'use client';

import { useProjects, useProjectStats, usePendingProjectDeletions, useAuth } from '@/hooks';
import { projectService } from '@/api';
import { DataTable, FilterPanel, TechnicianAvatarGroup } from '@/components/ui';
import type { Column, FilterConfig, FilterValues } from '@/components/ui';
import { formatDate } from '@/lib/utils';
import { Project, ProjectStatus } from '@/types';
import { Calendar, Plus, Check, Search, AlertTriangle, CheckCircle, XCircle, ChevronDown } from 'lucide-react';
import { useState, useMemo } from 'react';

import { ProjectModal, ConfirmModal } from '@/components/modals';
import { Edit, Trash2 } from 'lucide-react';

// Status Battery Component
function StatusBattery({ stats }: { stats: { total: number; completed: number; in_progress: number; scheduled: number; pending_schedule: number; draft: number } }) {
    const total = stats.total || 1;
    const getWidth = (count: number) => `${(count / total) * 100}%`;

    return (
        <div className="w-full h-3 flex rounded-full overflow-hidden bg-gray-200">
            {stats.completed > 0 && <div style={{ width: getWidth(stats.completed) }} className="bg-green-500" title={`Completed: ${stats.completed}`} />}
            {stats.in_progress > 0 && <div style={{ width: getWidth(stats.in_progress) }} className="bg-yellow-400" title={`In Progress: ${stats.in_progress}`} />}
            {stats.scheduled > 0 && <div style={{ width: getWidth(stats.scheduled) }} className="bg-blue-400" title={`Scheduled: ${stats.scheduled}`} />}
            {stats.pending_schedule > 0 && <div style={{ width: getWidth(stats.pending_schedule) }} className="bg-purple-400" title={`Needing Schedule: ${stats.pending_schedule}`} />}
            {stats.draft > 0 && <div style={{ width: getWidth(stats.draft) }} className="bg-gray-400" title={`Draft: ${stats.draft}`} />}
        </div>
    );
}

// Status options for inline dropdown
const STATUS_OPTIONS: { value: string; label: string; bg: string }[] = [
    { value: 'DRAFT', label: 'Draft', bg: 'bg-gray-400' },
    { value: 'PENDING_SCHEDULE', label: 'Needs Schedule', bg: 'bg-purple-500' },
    { value: 'SCHEDULED', label: 'Scheduled', bg: 'bg-blue-500' },
    { value: 'IN_PROGRESS', label: 'In Progress', bg: 'bg-yellow-500' },
    { value: 'COMPLETED', label: 'Completed', bg: 'bg-green-500' },
    { value: 'CANCELLED', label: 'Cancelled', bg: 'bg-red-500' },
];

// Inline Status Dropdown Component
function StatusDropdown({
    status,
    projectId,
    onStatusChange
}: {
    status: string;
    projectId: string;
    onStatusChange: (id: string, newStatus: string) => void;
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const currentStatus = STATUS_OPTIONS.find(s => s.value === status) || STATUS_OPTIONS[0];

    const handleSelect = async (newStatus: string) => {
        if (newStatus === status) {
            setIsOpen(false);
            return;
        }
        setIsUpdating(true);
        try {
            await onStatusChange(projectId, newStatus);
        } finally {
            setIsUpdating(false);
            setIsOpen(false);
        }
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                disabled={isUpdating}
                className={`w-40 px-3 py-1.5 rounded-full text-xs font-semibold text-white tracking-wide uppercase shadow-sm hover:opacity-90 transition-all transform hover:scale-105 cursor-pointer ${currentStatus.bg} ${isUpdating ? 'opacity-50' : ''} flex items-center justify-between`}
            >
                <span className="truncate">{isUpdating ? '...' : currentStatus.label}</span>
                <ChevronDown size={14} className="ml-1 opacity-80" />
            </button>
            {isOpen && (
                <>
                    <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
                    <div className="absolute z-20 mt-1 w-40 bg-white rounded-lg shadow-lg border border-gray-200 py-1 left-0">
                        {STATUS_OPTIONS.map(option => (
                            <button
                                key={option.value}
                                onClick={() => handleSelect(option.value)}
                                className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 transition-colors flex items-center gap-2 ${option.value === status ? 'bg-gray-50 font-medium' : ''}`}
                            >
                                <div className={`w-2.5 h-2.5 rounded-full ${option.bg}`} />
                                {option.label}
                            </button>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

// Inline Approval Toggle Component (Admin Only)
function ApprovalToggle({
    isApproved,
    projectId,
    isAdmin,
    onApprovalChange
}: {
    isApproved: boolean;
    projectId: string;
    isAdmin: boolean;
    onApprovalChange: (id: string, approved: boolean) => void;
}) {
    const [isUpdating, setIsUpdating] = useState(false);

    const handleToggle = async () => {
        if (!isAdmin || isUpdating) return;
        setIsUpdating(true);
        try {
            await onApprovalChange(projectId, !isApproved);
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <button
            onClick={handleToggle}
            disabled={!isAdmin || isUpdating}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${isApproved
                ? 'bg-blue-500 hover:bg-blue-600'
                : 'bg-gray-200 hover:bg-gray-300'
                } ${isAdmin ? 'cursor-pointer' : 'cursor-default'} ${isUpdating ? 'opacity-50' : ''}`}
            title={isAdmin ? (isApproved ? 'Click to unapprove' : 'Click to approve') : (isApproved ? 'Approved' : 'Not approved')}
        >
            <Check size={14} className={isApproved ? 'text-white' : 'text-gray-400'} />
        </button>
    );
}

// Filter configuration for projects
const PROJECT_FILTERS: FilterConfig[] = [
    {
        key: 'status',
        label: 'Status',
        type: 'select',
        options: [
            { value: 'DRAFT', label: 'Draft' },
            { value: 'PENDING_SCHEDULE', label: 'Needs Schedule' },
            { value: 'SCHEDULED', label: 'Scheduled' },
            { value: 'IN_PROGRESS', label: 'In Progress' },
            { value: 'COMPLETED', label: 'Completed' },
            { value: 'CANCELLED', label: 'Cancelled' },
        ]
    },
    {
        key: 'is_approved',
        label: 'Approval',
        type: 'select',
        options: [
            { value: 'true', label: 'Approved' },
            { value: 'false', label: 'Not Approved' },
        ]
    },
    {
        key: 'schedule_date',
        label: 'Schedule Date',
        type: 'dateRange',
    },
];

// Action Buttons Component
function ProjectActionMenu({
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
            <button
                onClick={onDelete}
                className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                title={isAdmin ? "Permanently delete project" : "Request project deletion"}
            >
                <Trash2 size={14} />
                Delete
            </button>
        </div>
    );
}


// Pending Deletion Card for Admin
function PendingDeletionCard({
    project,
    onApprove,
    onReject
}: {
    project: Project;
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
                    <p className="font-medium text-gray-900">{project.title}</p>
                    <p className="text-sm text-gray-500">{project.id} • {project.location}</p>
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

export default function ProjectsPage() {
    const { user } = useAuth();
    const { projects, isLoading, mutate } = useProjects();
    const { stats } = useProjectStats();
    const { pendingProjects, mutate: mutatePending } = usePendingProjectDeletions();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterValues, setFilterValues] = useState<FilterValues>({});

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);

    // Confirm modal state
    const [confirmModal, setConfirmModal] = useState<{
        isOpen: boolean;
        type: 'delete' | 'approve' | 'reject';
        project: Project | null;
    }>({ isOpen: false, type: 'delete', project: null });
    const [isProcessing, setIsProcessing] = useState(false);

    const isAdmin = user?.role === 'admin';

    // Apply filters - exclude pending deletion projects from main list
    const filteredProjects = useMemo(() => {
        return projects.filter(p => {
            // Exclude pending deletion from main list
            if (p.deletion_status === 'PENDING_APPROVAL') return false;

            // Status filter
            if (filterValues.status && p.status !== filterValues.status) return false;

            // Approval filter
            if (filterValues.is_approved) {
                const isApproved = filterValues.is_approved === 'true';
                if (p.is_approved !== isApproved) return false;
            }

            // Date range filter
            const dateRange = filterValues.schedule_date as { from?: string; to?: string } | undefined;
            if (dateRange?.from || dateRange?.to) {
                if (!p.schedule) return false;
                const scheduleDate = new Date(p.schedule.start_at);
                if (dateRange.from && scheduleDate < new Date(dateRange.from)) return false;
                if (dateRange.to && scheduleDate > new Date(dateRange.to)) return false;
            }

            return true;
        });
    }, [projects, filterValues]);

    // Define table columns
    const columns: Column<Project>[] = [
        {
            key: 'title',
            label: 'Project',
            sortable: true,
            render: (project) => (
                <div>
                    <div className="font-medium text-gray-800">{project.title}</div>
                    <div className="text-xs text-gray-400">{project.id}</div>
                </div>
            )
        },
        {
            key: 'status',
            label: 'Status',
            sortable: true,
            render: (project) => (
                <StatusDropdown
                    status={project.status}
                    projectId={project.id}
                    onStatusChange={handleStatusChange}
                />
            )
        },
        {
            key: 'schedule',
            label: 'Schedule',
            sortable: false,
            render: (project) => project.schedule ? (
                <div className="flex items-center gap-1 text-sm text-gray-600">
                    <Calendar size={14} className="text-gray-400" />
                    {formatDate(project.schedule.start_at)}
                </div>
            ) : (
                <span className="text-gray-400 italic text-sm">Not scheduled</span>
            )
        },
        {
            key: 'location',
            label: 'Location',
            sortable: true,
            render: (project) => (
                <span className="text-sm text-gray-600">{project.location}</span>
            )
        },
        {
            key: 'technicians',
            label: 'Team',
            sortable: false,
            render: (project) => (
                <TechnicianAvatarGroup
                    technicians={project.technicians?.map(t => ({ name: t.technician_id }))}
                    size="sm"
                />
            )
        },
        {
            key: 'is_approved',
            label: 'Approved',
            sortable: true,
            render: (project) => (
                <ApprovalToggle
                    isApproved={project.is_approved}
                    projectId={project.id}
                    isAdmin={isAdmin}
                    onApprovalChange={handleApprovalChange}
                />
            )
        },
        {
            key: 'actions',
            label: '',
            sortable: false,
            className: 'w-10',
            render: (project) => (
                <ProjectActionMenu
                    onEdit={() => handleEdit(project)}
                    onDelete={() => handleDelete(project)}
                    isAdmin={isAdmin}
                />
            )
        },
    ];

    const handleAdd = () => {
        setSelectedProject(null);
        setIsModalOpen(true);
    };

    const handleEdit = (project: Project) => {
        setSelectedProject(project);
        setIsModalOpen(true);
    };

    const handleDelete = (project: Project) => {
        setConfirmModal({ isOpen: true, type: 'delete', project });
    };

    const handleApproveDelete = (project: Project) => {
        setConfirmModal({ isOpen: true, type: 'approve', project });
    };

    const handleRejectDelete = (project: Project) => {
        setConfirmModal({ isOpen: true, type: 'reject', project });
    };

    // Inline status change handler
    const handleStatusChange = async (projectId: string, newStatus: string) => {
        try {
            await projectService.updateStatus(projectId, newStatus as ProjectStatus);
            mutate(); // Refresh data
        } catch (error) {
            console.error('Failed to update status:', error);
        }
    };

    // Inline approval toggle handler (Admin only)
    const handleApprovalChange = async (projectId: string, approved: boolean) => {
        try {
            await projectService.updateApproval(projectId, approved);
            mutate(); // Refresh data
        } catch (error) {
            console.error('Failed to update approval:', error);
        }
    };

    const handleConfirmAction = async () => {
        if (!confirmModal.project) return;
        setIsProcessing(true);
        try {
            if (confirmModal.type === 'delete') {
                if (isAdmin) {
                    await projectService.forceDelete(confirmModal.project.id);
                } else {
                    await projectService.requestDelete(confirmModal.project.id);
                }
            } else if (confirmModal.type === 'approve') {
                await projectService.approveDelete(confirmModal.project.id);
            } else {
                await projectService.rejectDelete(confirmModal.project.id);
            }
            mutate();
            mutatePending();
        } catch (error) {
            console.error('Failed action:', error);
        } finally {
            setIsProcessing(false);
            setConfirmModal({ isOpen: false, type: 'delete', project: null });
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
                    <h1 className="text-2xl font-bold text-gray-800">Projects Board</h1>
                    <p className="text-gray-500 text-sm mt-1">{projects.length} projects total</p>
                </div>
                <button
                    onClick={handleAdd}
                    className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium shadow-sm transition-colors"
                >
                    <Plus size={18} />
                    New Project
                </button>
            </div>

            {/* Pending Deletions Section (Admin Only) */}
            {isAdmin && pendingProjects.length > 0 && (
                <div className="bg-white p-4 rounded-xl shadow-sm border border-amber-200">
                    <h2 className="text-sm font-semibold text-amber-700 mb-3 flex items-center gap-2">
                        <AlertTriangle size={16} />
                        Pending Deletion Requests ({pendingProjects.length})
                    </h2>
                    <div className="space-y-3">
                        {pendingProjects.map(project => (
                            <PendingDeletionCard
                                key={project.id}
                                project={project}
                                onApprove={() => handleApproveDelete(project)}
                                onReject={() => handleRejectDelete(project)}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* Status Battery */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="flex justify-between text-xs text-gray-500 mb-2">
                    <span>Project Progress</span>
                    <span>{stats.completed} / {stats.total} completed</span>
                </div>
                <StatusBattery stats={stats} />
            </div>

            {/* Search Bar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                        type="text"
                        placeholder="Search projects by title or location..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                </div>
            </div>

            {/* Advanced Filters */}
            <FilterPanel
                filters={PROJECT_FILTERS}
                values={filterValues}
                onChange={setFilterValues}
                onReset={handleResetFilters}
            />

            {/* Projects Table with DataTable */}
            <DataTable
                data={filteredProjects}
                columns={columns}
                keyExtractor={(project) => project.id}
                searchTerm={searchTerm}
                searchKeys={['title', 'location']}
                pageSize={10}
                pageSizeOptions={[10, 25, 50]}
                isLoading={isLoading}
                loadingMessage="Loading projects..."
                emptyMessage={searchTerm || Object.keys(filterValues).length > 0
                    ? 'No projects match your filters'
                    : 'No projects yet. Create one to get started!'}
            />

            {/* Project Modal */}
            <ProjectModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                project={selectedProject}
                onSuccess={handleSuccess}
            />

            {/* Confirm Modal */}
            <ConfirmModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal({ isOpen: false, type: 'delete', project: null })}
                onConfirm={handleConfirmAction}
                type={confirmModal.type === 'reject' ? 'warning' : 'danger'}
                title={
                    confirmModal.type === 'delete' ? (isAdmin ? 'Delete Project Permanently' : 'Request Deletion') :
                        confirmModal.type === 'approve' ? 'Confirm Permanent Delete' :
                            'Cancel Deletion Request'
                }
                message={
                    confirmModal.type === 'delete'
                        ? (isAdmin
                            ? `Are you sure you want to permanently delete "${confirmModal.project?.title}"? This action cannot be undone.`
                            : `Request deletion for "${confirmModal.project?.title}"? An admin will need to approve.`) :
                        confirmModal.type === 'approve'
                            ? `Are you sure you want to permanently delete "${confirmModal.project?.title}"? This action cannot be undone.` :
                            `Cancel deletion request for "${confirmModal.project?.title}"?`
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
