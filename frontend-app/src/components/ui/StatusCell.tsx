import type { ProjectStatus } from '@/types';
import { cn } from '@/lib/utils';

interface StatusCellProps {
    status: ProjectStatus | string;
    onClick?: () => void;
    className?: string;
}

const statusConfig: Record<string, { label: string; bg: string }> = {
    DRAFT: { label: 'Draft', bg: 'bg-status-draft' },
    PENDING_SCHEDULE: { label: 'Needs Schedule', bg: 'bg-status-pending-schedule' },
    SCHEDULED: { label: 'Scheduled', bg: 'bg-status-scheduled' },
    IN_PROGRESS: { label: 'Working', bg: 'bg-status-in-progress' },
    COMPLETED: { label: 'Done', bg: 'bg-status-completed' },
    CANCELLED: { label: 'Cancelled', bg: 'bg-status-cancelled' },

    // Also handle customer/project deletion
    PENDING_APPROVAL: { label: 'Pending Delete', bg: 'bg-status-pending-approval' },
    NONE: { label: 'Active', bg: 'bg-green-100 text-green-700' }
};

export function StatusCell({ status, onClick, className }: StatusCellProps) {
    const config = statusConfig[status] || { label: status, bg: 'bg-gray-200' };

    return (
        <button
            onClick={onClick}
            className={cn(
                "px-4 py-1.5 rounded-full text-xs font-semibold text-white tracking-wide uppercase shadow-sm hover:opacity-90 transition-all transform hover:scale-105",
                config.bg,
                status === 'NONE' ? "text-green-800" : "text-white",
                className
            )}
        >
            {config.label}
        </button>
    );
}
