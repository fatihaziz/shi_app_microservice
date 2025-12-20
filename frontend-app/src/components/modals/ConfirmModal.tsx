'use client';

import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import { AlertTriangle, Trash2, Info, CheckCircle, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ConfirmModalType = 'danger' | 'warning' | 'info' | 'success';

interface ConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    type?: ConfirmModalType;
    isLoading?: boolean;
}

const iconMap = {
    danger: Trash2,
    warning: AlertTriangle,
    info: Info,
    success: CheckCircle,
};

const colorMap = {
    danger: {
        bg: 'bg-red-50',
        ring: 'text-red-600 bg-red-100',
        icon: 'text-red-600',
        button: 'bg-red-600 hover:bg-red-700 text-white shadow-sm shadow-red-200',
        title: 'text-gray-900',
    },
    warning: {
        bg: 'bg-amber-50',
        ring: 'text-amber-600 bg-amber-100',
        icon: 'text-amber-600',
        button: 'bg-amber-600 hover:bg-amber-700 text-white shadow-sm shadow-amber-200',
        title: 'text-gray-900',
    },
    info: {
        bg: 'bg-blue-50',
        ring: 'text-blue-600 bg-blue-100',
        icon: 'text-blue-600',
        button: 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-200',
        title: 'text-gray-900',
    },
    success: {
        bg: 'bg-green-50',
        ring: 'text-green-600 bg-green-100',
        icon: 'text-green-600',
        button: 'bg-green-600 hover:bg-green-700 text-white shadow-sm shadow-green-200',
        title: 'text-gray-900',
    },
};

export function ConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    type = 'danger',
    isLoading = false,
}: ConfirmModalProps) {
    const Icon = iconMap[type];
    const colors = colorMap[type];

    return (
        <Transition appear show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={onClose}>
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity" />
                </Transition.Child>

                <div className="fixed inset-0 z-10 overflow-y-auto">
                    <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                            enterTo="opacity-100 translate-y-0 sm:scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                            leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                        >
                            <Dialog.Panel className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-lg border border-gray-100">
                                {/* Close button */}
                                <div className="absolute right-4 top-4 z-10 hidden sm:block">
                                    <button
                                        type="button"
                                        className="rounded-full bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 p-1 hover:bg-gray-50 transition-colors"
                                        onClick={onClose}
                                        disabled={isLoading}
                                    >
                                        <span className="sr-only">Close</span>
                                        <X className="h-5 w-5" aria-hidden="true" />
                                    </button>
                                </div>

                                <div className="px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
                                    <div className="sm:flex sm:items-start">
                                        <div className={cn(
                                            "mx-auto flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full sm:mx-0 sm:h-12 sm:w-12 border-4 border-white shadow-sm",
                                            colors.ring
                                        )}>
                                            <Icon className="h-6 w-6" aria-hidden="true" />
                                        </div>
                                        <div className="mt-3 text-center sm:ml-5 sm:mt-0 sm:text-left w-full">
                                            <Dialog.Title as="h3" className={cn("text-xl font-bold leading-6", colors.title)}>
                                                {title}
                                            </Dialog.Title>
                                            <div className="mt-3">
                                                <p className="text-sm text-gray-500 leading-relaxed">
                                                    {message}
                                                </p>
                                            </div>
                                            {/* Optional: Add extra warning info for Danger type */}
                                            {type === 'danger' && (
                                                <div className="mt-4 rounded-md bg-red-50 p-3 border border-red-100">
                                                    <div className="flex">
                                                        <div className="flex-shrink-0">
                                                            <Info className="h-5 w-5 text-red-400" aria-hidden="true" />
                                                        </div>
                                                        <div className="ml-3 flex-1 md:flex md:justify-between">
                                                            <p className="text-xs text-red-700 font-medium">This action cannot be undone.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-gray-50/50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6 border-t border-gray-100">
                                    <button
                                        type="button"
                                        className={cn(
                                            "inline-flex w-full justify-center rounded-xl px-5 py-2.5 text-sm font-semibold shadow-sm sm:ml-3 sm:w-auto transition-all duration-200 transform active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2",
                                            colors.button,
                                            isLoading ? 'opacity-70 cursor-not-allowed' : ''
                                        )}
                                        onClick={onConfirm}
                                        disabled={isLoading}
                                    >
                                        {isLoading ? (
                                            <>
                                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                Processing...
                                            </>
                                        ) : confirmText}
                                    </button>
                                    <button
                                        type="button"
                                        className="mt-3 inline-flex w-full justify-center rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                                        onClick={onClose}
                                        disabled={isLoading}
                                    >
                                        {cancelText}
                                    </button>
                                </div>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}
