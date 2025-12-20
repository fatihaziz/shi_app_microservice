'use client';

import { useAuth } from '@/hooks';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export function AuthGuard({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, isLoading } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const [isAuthorized, setIsAuthorized] = useState(false);

    useEffect(() => {
        if (!isLoading) {
            if (!isAuthenticated) {
                // Redirect to login if not authenticated
                // Save the current path to redirect back after login (optional)
                router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
            } else {
                setIsAuthorized(true);
            }
        }
    }, [isAuthenticated, isLoading, router, pathname]);

    // Show nothing while loading or checking auth
    if (isLoading || !isAuthorized) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-gray-500 font-medium">Checking authentication...</p>
                </div>
            </div>
        );
    }

    return <>{children}</>;
}
