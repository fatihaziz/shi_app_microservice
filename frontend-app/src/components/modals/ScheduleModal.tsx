'use client';

import { useState, useEffect } from 'react';
import { Dialog } from '@headlessui/react';
import { X, Calendar, Clock, Users, AlertCircle } from 'lucide-react';
import { projectService } from '@/api';
import { useTechnicians } from '@/hooks';
import type { Project, UpdateScheduleRequest, ProjectStatus } from '@/types';

interface ScheduleModalProps {
    isOpen: boolean;
    onClose: () => void;
    project: Project | null;
    onSuccess: () => void;
}

const STATUS_OPTIONS: { value: ProjectStatus; label: string; color: string }[] = [
    { value: 'DRAFT', label: 'Draft', color: 'bg-gray-100 text-gray-700' },
    { value: 'PENDING_SCHEDULE', label: 'Needs Schedule', color: 'bg-purple-100 text-purple-700' },
    { value: 'SCHEDULED', label: 'Scheduled', color: 'bg-blue-100 text-blue-700' },
    { value: 'IN_PROGRESS', label: 'In Progress', color: 'bg-yellow-100 text-yellow-700' },
    { value: 'COMPLETED', label: 'Completed', color: 'bg-green-100 text-green-700' },
    { value: 'CANCELLED', label: 'Cancelled', color: 'bg-red-100 text-red-700' },
];

export function ScheduleModal({ isOpen, onClose, project, onSuccess }: ScheduleModalProps) {
    const { technicians } = useTechnicians();

    const [startAt, setStartAt] = useState('');
    const [endAt, setEndAt] = useState('');
    const [note, setNote] = useState('');
    const [selectedTechnicianIds, setSelectedTechnicianIds] = useState<string[]>([]);
    const [status, setStatus] = useState<ProjectStatus>('SCHEDULED');

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (project) {
            // Pre-fill with existing schedule data
            if (project.schedule) {
                setStartAt(project.schedule.start_at.slice(0, 16)); // datetime-local format
                setEndAt(project.schedule.end_at.slice(0, 16));
                setNote(project.schedule.note || '');
            } else {
                // Default to today
                const today = new Date().toISOString().slice(0, 16);
                setStartAt(today);
                setEndAt(today);
                setNote('');
            }

            // Pre-fill with existing technician assignments
            if (project.technicians && project.technicians.length > 0) {
                setSelectedTechnicianIds(project.technicians.map(t => t.technician_id));
            } else {
                setSelectedTechnicianIds([]);
            }

            setStatus(project.status);
        }
        setError('');
    }, [project, isOpen]);

    const handleTechnicianToggle = (techId: string) => {
        setSelectedTechnicianIds(prev =>
            prev.includes(techId)
                ? prev.filter(id => id !== techId)
                : [...prev, techId]
        );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!project) return;

        setError('');
        setIsLoading(true);

        try {
            // Update schedule and technician assignments
            const schedulePayload: UpdateScheduleRequest = {
                start_at: new Date(startAt).toISOString(),
                end_at: new Date(endAt).toISOString(),
                note: note || undefined,
                technician_ids: selectedTechnicianIds.length > 0 ? selectedTechnicianIds : undefined,
            };
            await projectService.updateSchedule(project.id, schedulePayload);

            // Update status if changed
            if (status !== project.status) {
                await projectService.updateStatus(project.id, status);
            }

            onSuccess();
            onClose();
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } };
            setError(error.response?.data?.message || 'Failed to update schedule');
        } finally {
            setIsLoading(false);
        }
    };

    if (!project) return null;

    // Filter available technicians (show all but highlight available ones)
    const availableTechnicians = technicians.filter(t => t.availability === 'available');
    const busyTechnicians = technicians.filter(t => t.availability !== 'available');

    return (
        <Dialog open={isOpen} onClose={onClose} className="relative z-50">
            {/* Backdrop */}
            <div className="fixed inset-0 bg-black/30" aria-hidden="true" />

            {/* Container */}
            <div className="fixed inset-0 flex items-center justify-center p-4">
                <Dialog.Panel className="mx-auto max-w-lg w-full rounded-xl bg-white p-6 shadow-xl overflow-hidden">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <Dialog.Title className="text-lg font-semibold text-gray-900">
                                Schedule Project
                            </Dialog.Title>
                            <p className="text-sm text-gray-500 mt-1">{project.title}</p>
                        </div>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-500 transition-colors">
                            <X size={20} />
                        </button>
                    </div>

                    {error && (
                        <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 flex items-center gap-2">
                            <AlertCircle size={16} />
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Schedule Section */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                                <Calendar size={16} className="text-indigo-600" />
                                Date & Time
                            </h3>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Start</label>
                                    <input
                                        type="datetime-local"
                                        required
                                        value={startAt}
                                        onChange={(e) => setStartAt(e.target.value)}
                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-sans"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">End</label>
                                    <input
                                        type="datetime-local"
                                        required
                                        value={endAt}
                                        onChange={(e) => setEndAt(e.target.value)}
                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-sans"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Notes</label>
                                <textarea
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                    rows={2}
                                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none transition-all"
                                    placeholder="Add scheduling notes..."
                                />
                            </div>
                        </div>

                        {/* Technician Assignment Section */}
                        <div className="space-y-3">
                            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                                <Users size={16} className="text-indigo-600" />
                                Technicians
                                {selectedTechnicianIds.length > 0 && (
                                    <span className="ml-auto text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-medium">
                                        {selectedTechnicianIds.length} selected
                                    </span>
                                )}
                            </h3>

                            <div className="max-h-48 overflow-y-auto border border-gray-200 rounded-lg scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
                                {availableTechnicians.length === 0 && busyTechnicians.length === 0 ? (
                                    <div className="p-4 text-sm text-gray-500 text-center italic">No technicians found.</div>
                                ) : (
                                    <div className="divide-y divide-gray-50">
                                        {availableTechnicians.map(tech => (
                                            <label
                                                key={tech.id}
                                                className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer transition-colors group"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={selectedTechnicianIds.includes(tech.id)}
                                                    onChange={() => handleTechnicianToggle(tech.id)}
                                                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                                />
                                                <div className="flex-1">
                                                    <div className="text-sm font-medium text-gray-800 group-hover:text-indigo-700 transition-colors">{tech.name}</div>
                                                    <div className="text-xs text-gray-500">{tech.specialty || 'General Technician'}</div>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                                    <span className="text-xs text-green-600 font-medium">Available</span>
                                                </div>
                                            </label>
                                        ))}
                                        {busyTechnicians.map(tech => (
                                            <label
                                                key={tech.id}
                                                className="flex items-center gap-3 p-3 bg-gray-50/50 hover:bg-gray-50 cursor-pointer transition-colors opacity-75"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={selectedTechnicianIds.includes(tech.id)}
                                                    onChange={() => handleTechnicianToggle(tech.id)}
                                                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                                />
                                                <div className="flex-1">
                                                    <div className="text-sm font-medium text-gray-600">{tech.name}</div>
                                                    <div className="text-xs text-gray-400">{tech.specialty || 'General'}</div>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                                                    <span className="text-xs text-amber-600 font-medium">Busy</span>
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Status Section */}
                        <div className="space-y-3">
                            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                                <Clock size={16} className="text-indigo-600" />
                                Update Status
                            </h3>
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                            >
                                {STATUS_OPTIONS.map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                        </div>

                        {/* Actions */}
                        <div className="flex justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900 rounded-lg transition-colors border border-gray-200"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm hover:shadow transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? 'Saving...' : 'Confirm Schedule'}
                            </button>
                        </div>
                    </form>
                </Dialog.Panel>
            </div>
        </Dialog>
    );
}
