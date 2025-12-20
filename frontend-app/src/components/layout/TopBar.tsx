'use client';

// import { Search, Bell } from 'lucide-react';

export function TopBar() {
    return (
        <header className="bg-white border-b border-gray-200 h-16 flex items-center px-6 justify-between sticky top-0 z-10 shadow-sm">

            {/* Left: Breadcrumbs or Title */}
            <div className="flex items-center">
                {/* We can use a proper breadcrumb hook later, for now static or simple */}
                <h2 className="text-lg font-semibold text-gray-700">Workspace</h2>
            </div>

            {/* Center: Global Search - Removed per user request */}
            <div className="flex-1 max-w-xl mx-8"></div>

            {/* Right: Actions */}
            <div className="flex items-center space-x-4">


                <div className="h-8 w-px bg-gray-200 mx-2"></div>

                <div className="flex items-center space-x-2">
                    {/* Avatar */}
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 border ring-2 ring-white"></div>
                </div>
            </div>
        </header>
    );
}
