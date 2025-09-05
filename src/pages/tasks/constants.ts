// Task status constants
export const TASK_STATUS = {
  TODO: 'TODO',
  IN_PROGRESS: 'IN_PROGRESS',
  IN_REVIEW: 'IN_REVIEW',
  DONE: 'DONE',
  BLOCKED: 'BLOCKED',
  CANCELLED: 'CANCELLED'
} as const;

// Task priority constants
export const TASK_PRIORITY = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  URGENT: 'URGENT'
} as const;

// Status tag configuration
export const STATUS_TAG_CONFIG = {
  [TASK_STATUS.TODO]: {
    color: 'default' as const,
    text: 'To Do',
    icon: 'ClockCircleOutlined'
  },
  [TASK_STATUS.IN_PROGRESS]: {
    color: 'processing' as const,
    text: 'In Progress',
    icon: 'SyncOutlined'
  },
  [TASK_STATUS.IN_REVIEW]: {
    color: 'warning' as const,
    text: 'In Review',
    icon: 'PauseCircleOutlined'
  },
  [TASK_STATUS.DONE]: {
    color: 'success' as const,
    text: 'Done',
    icon: 'CheckCircleOutlined'
  },
  [TASK_STATUS.CANCELLED]: {
    color: 'error' as const,
    text: 'Cancelled',
    icon: 'CloseCircleOutlined'
  },
  [TASK_STATUS.BLOCKED]: {
    color: 'error' as const,
    text: 'Blocked',
    icon: 'CloseCircleOutlined'
  }
} as const;
