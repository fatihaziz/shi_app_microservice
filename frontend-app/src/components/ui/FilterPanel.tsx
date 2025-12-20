'use client';

import { useState, useCallback } from 'react';
import { Filter, X, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FilterOption {
    value: string;
    label: string;
}

export interface FilterConfig {
    key: string;
    label: string;
    type: 'select' | 'date' | 'dateRange' | 'text';
    options?: FilterOption[];
    placeholder?: string;
}

export interface FilterValues {
    [key: string]: string | { from?: string; to?: string };
}

interface FilterPanelProps {
    filters: FilterConfig[];
    values: FilterValues;
    onChange: (values: FilterValues) => void;
    onReset: () => void;
    className?: string;
}

export function FilterPanel({ filters, values, onChange, onReset, className }: FilterPanelProps) {
    const [isExpanded, setIsExpanded] = useState(false);

    const handleFilterChange = useCallback((key: string, value: any) => {
        onChange({ ...values, [key]: value });
    }, [values, onChange]);

    const activeFilterCount = Object.entries(values).filter(([_, v]) => {
        if (typeof v === 'string') return v !== '';
        if (typeof v === 'object') return v?.from || v?.to;
        return false;
    }).length;

    return (
        <div className={cn("bg-white rounded-xl shadow-sm border border-gray-100", className)}>
            {/* Toggle Header */}
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
                <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                    <Filter size={16} className="text-gray-400" />
                    Advanced Filters
                    {activeFilterCount > 0 && (
                        <span className="px-2 py-0.5 text-xs bg-indigo-100 text-indigo-700 rounded-full">
                            {activeFilterCount} active
                        </span>
                    )}
                </div>
                <div className={cn(
                    "transition-transform",
                    isExpanded ? "rotate-180" : ""
                )}>
                    <X size={16} className={cn(
                        "text-gray-400 transition-opacity",
                        isExpanded ? "opacity-100" : "opacity-0 -rotate-45"
                    )} />
                </div>
            </button>

            {/* Filter Fields */}
            {isExpanded && (
                <div className="px-4 pb-4 border-t border-gray-100">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
                        {filters.map(filter => (
                            <div key={filter.key}>
                                <label className="block text-xs font-medium text-gray-500 mb-1">
                                    {filter.label}
                                </label>

                                {filter.type === 'select' && (
                                    <select
                                        value={(values[filter.key] as string) || ''}
                                        onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    >
                                        <option value="">{filter.placeholder || `All ${filter.label}`}</option>
                                        {filter.options?.map(opt => (
                                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                                        ))}
                                    </select>
                                )}

                                {filter.type === 'text' && (
                                    <input
                                        type="text"
                                        value={(values[filter.key] as string) || ''}
                                        onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                                        placeholder={filter.placeholder}
                                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                )}

                                {filter.type === 'date' && (
                                    <input
                                        type="date"
                                        value={(values[filter.key] as string) || ''}
                                        onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                )}

                                {filter.type === 'dateRange' && (
                                    <div className="flex gap-2">
                                        <input
                                            type="date"
                                            value={(values[filter.key] as any)?.from || ''}
                                            onChange={(e) => handleFilterChange(filter.key, {
                                                ...(values[filter.key] as any),
                                                from: e.target.value
                                            })}
                                            className="flex-1 px-2 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                            placeholder="From"
                                        />
                                        <input
                                            type="date"
                                            value={(values[filter.key] as any)?.to || ''}
                                            onChange={(e) => handleFilterChange(filter.key, {
                                                ...(values[filter.key] as any),
                                                to: e.target.value
                                            })}
                                            className="flex-1 px-2 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                            placeholder="To"
                                        />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Reset Button */}
                    {activeFilterCount > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-100 flex justify-end">
                            <button
                                onClick={onReset}
                                className="inline-flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                            >
                                <RotateCcw size={14} />
                                Reset All Filters
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
