'use client';

import { useProjects, useTodayProjects, useAuth } from '@/hooks';
import { StatusCell } from '@/components/ui/StatusCell';
import { TechnicianAvatarGroup } from '@/components/ui/TechnicianAvatarGroup';
import { cn, formatDate } from '@/lib/utils';
import { Project } from '@/types';
import { Calendar, Clock, MapPin, CheckCircle, AlertCircle, Users, Plus } from 'lucide-react';
import { useMemo } from 'react';
import Link from 'next/link';

// Status Battery Component
function StatusBattery({ projects }: { projects: Project[] }) {
    const total = projects.length;
    if (total === 0) return null;

    const counts: Record<string, number> = projects.reduce((acc, p) => {
        acc[p.status] = (acc[p.status] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const getWidth = (count: number) => `${(count / total) * 100}%`;

    return (
        <div className="w-full h-8 flex rounded-full overflow-hidden shadow-sm my-4">
            {counts['COMPLETED'] > 0 && <div style={{ width: getWidth(counts['COMPLETED']) }} className="bg-green-500 hover:opacity-90 transition-all" title={`Completed: ${counts['COMPLETED']}`} />}
            {counts['IN_PROGRESS'] > 0 && <div style={{ width: getWidth(counts['IN_PROGRESS']) }} className="bg-yellow-400 hover:opacity-90 transition-all" title={`In Progress: ${counts['IN_PROGRESS']}`} />}
            {counts['SCHEDULED'] > 0 && <div style={{ width: getWidth(counts['SCHEDULED']) }} className="bg-blue-400 hover:opacity-90 transition-all" title={`Scheduled: ${counts['SCHEDULED']}`} />}
            {counts['PENDING_SCHEDULE'] > 0 && <div style={{ width: getWidth(counts['PENDING_SCHEDULE']) }} className="bg-purple-400 hover:opacity-90 transition-all" title={`Needing Schedule: ${counts['PENDING_SCHEDULE']}`} />}
            {counts['DRAFT'] > 0 && <div style={{ width: getWidth(counts['DRAFT']) }} className="bg-gray-400 hover:opacity-90 transition-all" title={`Draft: ${counts['DRAFT']}`} />}
        </div>
    );
}

// Stats Widget
function StatCard({ label, value, icon: Icon, color }: { label: string; value: number; icon: React.ElementType; color: string }) {
    return (
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className={cn("p-3 rounded-lg text-white shadow-md", color)}>
                <Icon size={24} />
            </div>
            <div>
                <p className="text-sm text-gray-500 uppercase tracking-wide font-medium">{label}</p>
                <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
            </div>
        </div>
    );
}

// Get greeting based on time
function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
}

export default function DashboardPage() {
    const { user } = useAuth();
    const { projects, isLoading } = useProjects();
    const { projects: todayProjects } = useTodayProjects();

    // Filter: Only show projects that are ACTIVE (not cancelled) AND APPROVED
    const activeApprovedProjects = useMemo(() => {
        return projects.filter(p =>
            p.status !== 'CANCELLED' &&
            p.is_approved === true
        );
    }, [projects]);

    // Today's schedule: Only approved and active projects scheduled for today
    const todayActiveProjects = useMemo(() => {
        return todayProjects.filter(p =>
            p.status !== 'CANCELLED' &&
            p.is_approved === true
        );
    }, [todayProjects]);

    // Calculate stats from filtered projects
    const stats = useMemo(() => {
        return [
            {
                label: 'Active Projects',
                value: activeApprovedProjects.length,
                icon: Calendar,
                color: 'bg-indigo-500'
            },
            {
                label: 'In Progress',
                value: activeApprovedProjects.filter(p => p.status === 'IN_PROGRESS').length,
                icon: Clock,
                color: 'bg-yellow-500'
            },
            {
                label: 'Scheduled Today',
                value: todayActiveProjects.length,
                icon: MapPin,
                color: 'bg-blue-500'
            },
            {
                label: 'Pending Approval',
                value: projects.filter(p => !p.is_approved && p.status !== 'CANCELLED').length,
                icon: AlertCircle,
                color: 'bg-amber-500'
            },
        ];
    }, [activeApprovedProjects, todayActiveProjects, projects]);

    return (
        <div className="w-full px-6 space-y-8">
            {/* Welcome Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        {getGreeting()}, {user?.name || 'Admin'}!
                    </h1>
                    <p className="text-gray-500 mt-1">Here's what's happening with your projects today.</p>
                </div>
                <div className="mt-4 md:mt-0">
                    <Link
                        href="/projects"
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 !text-white rounded-lg shadow-sm text-sm font-medium transition-colors"
                    >
                        <Plus size={18} />
                        Quick Add
                    </Link>
                </div>
            </div>

            {/* Notice: Dashboard only shows approved & active projects */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-center gap-2 text-sm text-blue-700">
                <CheckCircle size={16} />
                <span>Dashboard hanya menampilkan proyek yang <strong>aktif</strong> dan <strong>sudah disetujui</strong>.</span>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat, i) => (
                    <StatCard key={i} {...stat} />
                ))}
            </div>

            {/* Visual Battery */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h2 className="text-lg font-semibold text-gray-700 mb-2">Project Health (Approved Only)</h2>
                {activeApprovedProjects.length > 0 ? (
                    <>
                        <StatusBattery projects={activeApprovedProjects} />
                        <div className="flex justify-between text-xs text-gray-400">
                            <span>Completed</span>
                            <span>In Progress</span>
                            <span>Scheduled</span>
                            <span>Pending Schedule</span>
                        </div>
                    </>
                ) : (
                    <p className="text-gray-500 text-sm py-4 text-center">No approved projects yet.</p>
                )}
            </div>

            {/* Today's Schedule (Table) */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-gray-700">Today's Schedule (Approved)</h2>
                    <span className="text-sm text-gray-400">{new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>

                <div className="overflow-x-auto">
                    {isLoading ? (
                        <div className="p-8 text-center text-gray-500">Loading...</div>
                    ) : todayActiveProjects.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                            <Calendar size={48} className="mx-auto text-gray-300 mb-2" />
                            <p>No approved projects scheduled for today.</p>
                        </div>
                    ) : (
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Project</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Technicians</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {todayActiveProjects.map(project => (
                                    <tr key={project.id} className="hover:bg-gray-50 transition-colors cursor-pointer">
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-gray-800">{project.title}</div>
                                            <div className="text-xs text-gray-500">{project.id}</div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {project.schedule ? (
                                                <>
                                                    {new Date(project.schedule.start_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                                    {' - '}
                                                    {new Date(project.schedule.end_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                                </>
                                            ) : '-'}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">{project.location}</td>
                                        <td className="px-6 py-4">
                                            {project.technicians && project.technicians.length > 0 ? (
                                                <TechnicianAvatarGroup
                                                    technicians={project.technicians.map(t => ({ name: t.technician_id }))}
                                                    size="sm"
                                                />
                                            ) : (
                                                <span className="text-gray-400 text-sm italic">Not assigned</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <StatusCell status={project.status} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Quick Stats: Unapproved Projects (for Admin awareness) */}
            {projects.filter(p => !p.is_approved).length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                    <div className="flex items-center gap-2 text-amber-700 mb-2">
                        <AlertCircle size={18} />
                        <h3 className="font-semibold">Projects Awaiting Approval</h3>
                    </div>
                    <p className="text-sm text-amber-600">
                        There are <strong>{projects.filter(p => !p.is_approved).length}</strong> projects that haven't been approved yet.
                        These projects are not shown in the dashboard.
                    </p>
                    <Link
                        href="/projects"
                        className="text-sm text-amber-700 hover:text-amber-800 underline mt-2 inline-block"
                    >
                        View all projects →
                    </Link>
                </div>
            )}
        </div>
    );
}
