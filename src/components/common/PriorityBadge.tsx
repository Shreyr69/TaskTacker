import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Priority, PRIORITY_LABELS, PRIORITY_COLORS } from '../../types';
import { cn } from '@/lib/utils';

interface PriorityBadgeProps {
  priority: Priority;
  className?: string;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, className }) => {
  const getVariant = (priority: Priority) => {
    switch (priority) {
      case 'P1': return 'priority-critical' as const;
      case 'P2': return 'priority-high' as const;
      case 'P3': return 'priority-normal' as const;
      case 'P4': return 'priority-low' as const;
      default: return 'secondary' as const;
    }
  };
  
  return (
    <Badge 
      variant={getVariant(priority)}
      className={cn("font-medium", className)}
    >
      {PRIORITY_LABELS[priority]}
    </Badge>
  );
};