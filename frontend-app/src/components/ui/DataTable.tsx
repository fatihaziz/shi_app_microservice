'use client';

import { useState, useMemo, useCallback } from 'react';
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

export type SortDirection = 'asc' | 'desc' | null;

export interface Column<T> {
    key: string;
    label: string;
    sortable?: boolean;
    render?: (item: T, index: number) => React.ReactNode;
    className?: string;
    headerClassName?: string;
}

export interface DataTableProps<T> {
    data: T[];
    columns: Column<T>[];
    keyExtractor: (item: T) => string | number;
    searchTerm?: string;
    searchKeys?: (keyof T)[];
    pageSize?: number;
    pageSizeOptions?: number[];
    emptyMessage?: string;
    isLoading?: boolean;
    loadingMessage?: string;
    onRowClick?: (item: T) => void;
    rowClassName?: (item: T) => string;
}

interface SortState {
    key: string | null;
    direction: SortDirection;
}

export function DataTable<T extends Record<string, any>>({
    data,
    columns,
    keyExtractor,
    searchTerm = '',
    searchKeys = [],
    pageSize: initialPageSize = 10,
    pageSizeOptions = [10, 25, 50, 100],
    emptyMessage = 'No data available',
    isLoading = false,
    loadingMessage = 'Loading...',
    onRowClick,
    rowClassName,
}: DataTableProps<T>) {
    const [sortState, setSortState] = useState<SortState>({ key: null, direction: null });
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(initialPageSize);

    // Filter data based on search term
    const filteredData = useMemo(() => {
        if (!searchTerm || searchKeys.length === 0) return data;

        const term = searchTerm.toLowerCase();
        return data.filter(item =>
            searchKeys.some(key => {
                const value = item[key];
                if (typeof value === 'string') {
                    return value.toLowerCase().includes(term);
                }
                if (typeof value === 'number') {
                    return value.toString().includes(term);
                }
                return false;
            })
        );
    }, [data, searchTerm, searchKeys]);

    // Sort data
    const sortedData = useMemo(() => {
        if (!sortState.key || !sortState.direction) return filteredData;

        return [...filteredData].sort((a, b) => {
            const aValue = a[sortState.key!];
            const bValue = b[sortState.key!];

            // Handle null/undefined
            if (aValue == null && bValue == null) return 0;
            if (aValue == null) return sortState.direction === 'asc' ? 1 : -1;
            if (bValue == null) return sortState.direction === 'asc' ? -1 : 1;

            // Compare values
            let comparison = 0;
            if (typeof aValue === 'string' && typeof bValue === 'string') {
                comparison = aValue.localeCompare(bValue);
            } else if (typeof aValue === 'number' && typeof bValue === 'number') {
                comparison = aValue - bValue;
            } else {
                comparison = String(aValue).localeCompare(String(bValue));
            }

            return sortState.direction === 'asc' ? comparison : -comparison;
        });
    }, [filteredData, sortState]);

    // Paginate data
    const paginatedData = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;
        return sortedData.slice(startIndex, startIndex + pageSize);
    }, [sortedData, currentPage, pageSize]);

    // Calculate pagination info
    const totalPages = Math.ceil(sortedData.length / pageSize);
    const startItem = sortedData.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const endItem = Math.min(currentPage * pageSize, sortedData.length);

    // Handle sort
    const handleSort = useCallback((key: string) => {
        setSortState(prev => {
            if (prev.key !== key) {
                return { key, direction: 'asc' };
            }
            if (prev.direction === 'asc') {
                return { key, direction: 'desc' };
            }
            return { key: null, direction: null };
        });
    }, []);

    // Handle page change
    const handlePageChange = useCallback((page: number) => {
        setCurrentPage(Math.max(1, Math.min(page, totalPages)));
    }, [totalPages]);

    // Handle page size change
    const handlePageSizeChange = useCallback((newSize: number) => {
        setPageSize(newSize);
        setCurrentPage(1);
    }, []);

    // Reset all filters
    const handleReset = useCallback(() => {
        setSortState({ key: null, direction: null });
        setCurrentPage(1);
        setPageSize(initialPageSize);
    }, [initialPageSize]);

    // Render sort indicator
    const renderSortIndicator = (key: string) => {
        if (sortState.key !== key) {
            return <div className="w-4 h-4 opacity-0 group-hover:opacity-30 transition-opacity"><ChevronUp size={14} /></div>;
        }
        return sortState.direction === 'asc'
            ? <ChevronUp size={14} className="text-indigo-600" />
            : <ChevronDown size={14} className="text-indigo-600" />;
    };

    if (isLoading) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center text-gray-500">
                {loadingMessage}
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            {columns.map(column => (
                                <th
                                    key={column.key}
                                    className={cn(
                                        "px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider",
                                        column.sortable && "cursor-pointer select-none hover:bg-gray-100 group transition-colors",
                                        column.headerClassName
                                    )}
                                    onClick={column.sortable ? () => handleSort(column.key) : undefined}
                                >
                                    <div className="flex items-center gap-1">
                                        <span>{column.label}</span>
                                        {column.sortable && renderSortIndicator(column.key)}
                                    </div>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedData.length === 0 ? (
                            <tr>
                                <td colSpan={columns.length} className="px-4 py-8 text-center text-gray-500">
                                    {emptyMessage}
                                </td>
                            </tr>
                        ) : (
                            paginatedData.map((item, index) => (
                                <tr
                                    key={keyExtractor(item)}
                                    className={cn(
                                        "border-b border-gray-100 transition-colors",
                                        onRowClick && "cursor-pointer hover:bg-gray-50",
                                        rowClassName?.(item)
                                    )}
                                    onClick={onRowClick ? () => onRowClick(item) : undefined}
                                >
                                    {columns.map(column => (
                                        <td key={column.key} className={cn("px-4 py-3", column.className)}>
                                            {column.render
                                                ? column.render(item, index)
                                                : (item[column.key] as React.ReactNode)}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Footer */}
            {sortedData.length > 0 && (
                <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex flex-wrap items-center justify-between gap-4">
                    {/* Left: Info & Reset */}
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-500">
                            Showing {startItem} to {endItem} of {sortedData.length} entries
                        </span>
                        {(sortState.key || currentPage > 1 || pageSize !== initialPageSize) && (
                            <button
                                onClick={handleReset}
                                className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-indigo-600 transition-colors"
                            >
                                <RotateCcw size={12} />
                                Reset
                            </button>
                        )}
                    </div>

                    {/* Right: Page Size & Navigation */}
                    <div className="flex items-center gap-4">
                        {/* Page Size Selector */}
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-500">Show</span>
                            <select
                                value={pageSize}
                                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                                className="px-2 py-1 text-sm border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            >
                                {pageSizeOptions.map(size => (
                                    <option key={size} value={size}>{size}</option>
                                ))}
                            </select>
                        </div>

                        {/* Page Navigation */}
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => handlePageChange(1)}
                                disabled={currentPage === 1}
                                className="p-1 rounded hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                title="First page"
                            >
                                <ChevronsLeft size={16} />
                            </button>
                            <button
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage === 1}
                                className="p-1 rounded hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                title="Previous page"
                            >
                                <ChevronLeft size={16} />
                            </button>

                            <span className="px-3 py-1 text-sm text-gray-700">
                                Page {currentPage} of {totalPages || 1}
                            </span>

                            <button
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage >= totalPages}
                                className="p-1 rounded hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                title="Next page"
                            >
                                <ChevronRight size={16} />
                            </button>
                            <button
                                onClick={() => handlePageChange(totalPages)}
                                disabled={currentPage >= totalPages}
                                className="p-1 rounded hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                title="Last page"
                            >
                                <ChevronsRight size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
