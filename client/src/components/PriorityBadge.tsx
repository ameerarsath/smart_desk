import React from 'react';
import { cn } from '@/lib/utils';

interface PriorityBadgeProps {
    priority: 'low' | 'medium' | 'high' | 'urgent';
    className?: string;
}

const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, className }) => {
    const getPriorityConfig = (priority: string) => {
        switch (priority) {
            case 'low':
                return { label: 'Low', className: 'priority-low' };
            case 'medium':
                return { label: 'Medium', className: 'priority-medium' };
            case 'high':
                return { label: 'High', className: 'priority-high' };
            case 'urgent':
                return { label: 'Urgent', className: 'priority-urgent' };
            default:
                return { label: priority, className: 'priority-low' };
        }
    };

    const config = getPriorityConfig(priority);

    return (
        <span className={cn('status-badge', config.className, className)}>
            {config.label}
        </span>
    );
};

export default PriorityBadge;
