import React from 'react';
import { Tag } from 'antd';
import type { Priority } from '@/types/task';

// Define Priority as a constant object to use as a value
export const TASK_PRIORITY = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  URGENT: 'URGENT'
} as const;

const priorityTagMap = {
  [TASK_PRIORITY.LOW]: { 
    color: 'blue' as const, 
    text: 'Low' 
  },
  [TASK_PRIORITY.MEDIUM]: { 
    color: 'orange' as const, 
    text: 'Medium' 
  },
  [TASK_PRIORITY.HIGH]: { 
    color: 'red' as const, 
    text: 'High' 
  },
  [TASK_PRIORITY.URGENT]: { 
    color: 'magenta' as const, 
    text: 'Urgent' 
  }
} as const;

interface PriorityTagProps {
  priority?: Priority;
  className?: string;
  style?: React.CSSProperties;
}

const PriorityTag: React.FC<PriorityTagProps> = ({ priority, className, style }) => {
  const priorityInfo = priority ? (priorityTagMap[priority] || { 
    color: 'default' as const, 
    text: priority 
  }) : { 
    color: 'default' as const, 
    text: 'Unassigned' 
  };
  
  return (
    <Tag 
      color={priorityInfo.color}
      className={className}
      style={style}
    >
      {priorityInfo.text}
    </Tag>
  );
};

export default PriorityTag;
