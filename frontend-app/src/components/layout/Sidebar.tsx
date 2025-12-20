'use client';

import { cn } from '@/lib/utils';
import {
    LayoutGrid,
    Layers,
    Users,
    Wrench,
    Bell,
    LogOut,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, Fragment } from 'react';
import { useAuth } from '@/hooks';
import { Menu, Transition } from '@headlessui/react';

const menuItems = [
    { name: 'Dashboard', icon: LayoutGrid, href: '/dashboard' },
    { name: 'Projects', icon: Layers, href: '/projects' },
    { name: 'Customers', icon: Users, href: '/customers' },
    { name: 'Technicians', icon: Wrench, href: '/technicians' },
];

export function Sidebar() {
    const pathname = usePathname();
    const [collapsed, setCollapsed] = useState(false);
    const { user, logout } = useAuth();

    return (
        <div
            className={cn(
                "flex flex-col h-screen bg-monday-dark text-white transition-all duration-300 relative",
                collapsed ? "w-20" : "w-64"
            )}
        >
            {/* Logo Area */}
            <div className="flex items-center justify-between p-4 border-b border-gray-700">
                {!collapsed && <h1 className="text-xl font-bold tracking-tight text-white">Smart Home Innovation</h1>}
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="p-1 rounded-md hover:bg-gray-700 text-gray-400 hover:text-white"
                >
                    {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
                </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-6 space-y-2 px-2">
                {menuItems.map((item) => {
                    const isActive = pathname.startsWith(item.href);
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center px-3 py-2.5 rounded-lg transition-colors group",
                                isActive
                                    ? "bg-monday-primary text-white"
                                    : "text-gray-400 hover:bg-gray-800 hover:text-white"
                            )}
                        >
                            <item.icon size={20} className={cn("shrink-0", collapsed ? "mx-auto" : "mr-3")} />
                            {!collapsed && (
                                <span className="text-sm font-medium">{item.name}</span>
                            )}

                            {/* Tooltip for collapsed mode */}
                            {collapsed && (
                                <div className="absolute left-16 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap pointer-events-none">
                                    {item.name}
                                </div>
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* User / Footer */}
            <div className="p-4 border-t border-gray-700">
                <Menu as="div" className="relative">
                    <Menu.Button className={cn(
                        "flex items-center w-full rounded-lg hover:bg-gray-800 transition-colors focus:outline-none",
                        collapsed ? "justify-center p-2" : "px-3 py-2"
                    )}>
                        <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold text-xs shrink-0">
                            {user?.name?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        {!collapsed && (
                            <div className="ml-3 text-left overflow-hidden">
                                <p className="text-sm font-medium text-white truncate">{user?.name || 'User'}</p>
                                <p className="text-xs text-gray-400 truncate">{user?.email || 'View Profile'}</p>
                            </div>
                        )}
                    </Menu.Button>
                    <Transition
                        as={Fragment}
                        enter="transition ease-out duration-100"
                        enterFrom="transform opacity-0 scale-95"
                        enterTo="transform opacity-100 scale-100"
                        leave="transition ease-in duration-75"
                        leaveFrom="transform opacity-100 scale-100"
                        leaveTo="transform opacity-0 scale-95"
                    >
                        <Menu.Items className="absolute bottom-full left-0 mb-2 w-56 origin-bottom-left divide-y divide-gray-100 rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50">

                            <div className="px-1 py-1">
                                <Menu.Item>
                                    {({ active }) => (
                                        <button
                                            onClick={logout}
                                            className={`${active ? 'bg-red-50 text-red-900' : 'text-gray-900'
                                                } group flex w-full items-center rounded-md px-2 py-2 text-sm text-red-600`}
                                        >
                                            <LogOut className="mr-2 h-4 w-4" aria-hidden="true" />
                                            Logout
                                        </button>
                                    )}
                                </Menu.Item>
                            </div>
                        </Menu.Items>
                    </Transition>
                </Menu>
            </div>
        </div>
    );
}
