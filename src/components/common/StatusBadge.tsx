import React from 'react';
import { Badge } from '@/components/ui/badge';
import { TaskStatus, STATUS_LABELS, STATUS_COLORS } from '../../types';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: TaskStatus;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const getVariant = (status: TaskStatus) => {
    switch (status) {
      case 'new': return 'status-new' as const;
      case 'in-progress': return 'status-progress' as const;
      case 'on-hold': return 'status-hold' as const;
      case 'testing': return 'status-testing' as const;
      case 'completed': return 'status-completed' as const;
      default: return 'secondary' as const;
    }
  };
  
  return (
    <Badge 
      variant={getVariant(status)}
      className={cn("font-medium capitalize", className)}
    >
      {STATUS_LABELS[status]}
    </Badge>
  );
};