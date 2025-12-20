import type { Technician } from '@/types';
import { cn } from '@/lib/utils';
import { User } from 'lucide-react';

interface TechniciansProps {
    technicians?: Partial<Technician>[];
    size?: 'sm' | 'md';
}

export function TechnicianAvatarGroup({ technicians = [], size = 'md' }: TechniciansProps) {
    const displayTechs = technicians.slice(0, 3);
    const remaining = Math.max(0, technicians.length - 3);

    const sizeClasses = size === 'sm' ? 'w-6 h-6 text-[10px]' : 'w-8 h-8 text-xs';

    if (technicians.length === 0) {
        return (
            <div className={cn("rounded-full bg-gray-100 flex items-center justify-center text-gray-400 border border-gray-200", sizeClasses)}>
                <User size={size === 'sm' ? 12 : 14} />
            </div>
        );
    }

    return (
        <div className="flex -space-x-2 overflow-hidden items-center">
            {displayTechs.map((tech, i) => (
                <div
                    key={i}
                    title={tech.name}
                    className={cn(
                        "inline-flex items-center justify-center rounded-full ring-2 ring-white text-white font-medium bg-indigo-500",
                        sizeClasses
                    )}
                    style={{ backgroundColor: stringToColor(tech.name || 'Unknown') }}
                >
                    {getInitials(tech.name || '?')}
                </div>
            ))}
            {remaining > 0 && (
                <div className={cn(
                    "inline-flex items-center justify-center rounded-full ring-2 ring-white bg-gray-200 text-gray-600 font-medium",
                    sizeClasses
                )}>
                    +{remaining}
                </div>
            )}
        </div>
    );
}

// Utility to generate consistent color from string
function stringToColor(string: string) {
    let hash = 0;
    for (let i = 0; i < string.length; i++) {
        hash = string.charCodeAt(i) + ((hash << 5) - hash);
    }
    const c = (hash & 0x00ffffff).toString(16).toUpperCase();
    return '#' + '00000'.substring(0, 6 - c.length) + c;
}

function getInitials(name: string) {
    return name
        .split(' ')
        .map(n => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase();
}
