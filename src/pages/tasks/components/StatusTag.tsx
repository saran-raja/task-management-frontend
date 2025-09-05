import React from 'react';
import { Tag } from 'antd';
import { 
  CheckCircleOutlined, 
  ClockCircleOutlined, 
  SyncOutlined, 
  CloseCircleOutlined,
  PauseCircleOutlined
} from '@ant-design/icons';
import type { TaskStatus } from '@/types/task';
import { TASK_STATUS } from '../constants';

type StatusTagConfig = {
  color: 'default' | 'success' | 'processing' | 'error' | 'warning';
  text: string;
  icon: React.ReactNode;
};

const statusTagMap: Record<TaskStatus, StatusTagConfig> = {
  [TASK_STATUS.TODO]: {
    color: 'default',
    text: 'To Do',
    icon: <ClockCircleOutlined />
  },
  [TASK_STATUS.IN_PROGRESS]: {
    color: 'processing',
    text: 'In Progress',
    icon: <SyncOutlined spin />
  },
  [TASK_STATUS.IN_REVIEW]: {
    color: 'warning',
    text: 'In Review',
    icon: <PauseCircleOutlined />
  },
  [TASK_STATUS.DONE]: {
    color: 'success',
    text: 'Done',
    icon: <CheckCircleOutlined />
  },
  [TASK_STATUS.CANCELLED]: {
    color: 'error',
    text: 'Cancelled',
    icon: <CloseCircleOutlined />
  },
  [TASK_STATUS.BLOCKED]: {
    color: 'error',
    text: 'Blocked',
    icon: <CloseCircleOutlined />
  }
};

interface StatusTagProps {
  status: TaskStatus;
  className?: string;
  style?: React.CSSProperties;
  size?: 'large' | 'middle' | 'small';
  showText?: boolean;
}

const StatusTag: React.FC<StatusTagProps> = ({ status, className, style, size, showText = true }) => {
  const tagInfo = statusTagMap[status] || { 
    color: 'default', 
    text: status, 
    icon: null 
  };
  
  return (
    <Tag 
      color={tagInfo.color} 
      icon={tagInfo.icon} 
      style={{ 
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        margin: 0,
        fontSize: size === 'small' ? '12px' : size === 'large' ? '16px' : '14px',
        padding: size === 'small' ? '0 6px' : '2px 8px',
        ...style 
      }}
    >
      {showText && tagInfo.text}
    </Tag>
  );
};

export default StatusTag;
