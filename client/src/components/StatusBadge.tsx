import React from 'react';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
    status: 'open' | 'triaged' | 'waiting_human' | 'resolved' | 'closed';
    className?: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
    const getStatusConfig = (status: string) => {
        switch (status) {
            case 'open':
                return { label: 'Open', className: 'status-open' };
            case 'triaged':
                return { label: 'Triaged', className: 'status-triaged' };
            case 'waiting_human':
                return { label: 'Waiting for Agent', className: 'status-waiting' };
            case 'resolved':
                return { label: 'Resolved', className: 'status-resolved' };
            case 'closed':
                return { label: 'Closed', className: 'status-closed' };
            default:
                return { label: status, className: 'status-open' };
        }
    };

    const config = getStatusConfig(status);

    return (
        <span className={cn('status-badge', config.className, className)}>
            {config.label}
        </span>
    );
};

export default StatusBadge;
