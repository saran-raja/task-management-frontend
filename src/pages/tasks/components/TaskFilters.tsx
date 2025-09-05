import React from 'react';
import { Input, Select, DatePicker, Space, Button, Row, Col } from 'antd';
import { 
  SearchOutlined, 
  FilterOutlined, 
  ClearOutlined 
} from '@ant-design/icons';
import { TaskFiltersProps, TaskStatus, TaskPriority, TaskStatusValues, TaskPriorityValues } from '../types';
import dayjs, { Dayjs } from 'dayjs';

const { RangePicker } = DatePicker;

const TaskFilters: React.FC<TaskFiltersProps> = ({
  filters,
  onSearch,
  onStatusFilter,
  onPriorityFilter,
  onDateRangeChange,
}) => {
  const statusOptions = Object.entries(TaskStatusValues).map(([key, value]) => ({
    value,
    label: key.split('_').map(word => word.charAt(0) + word.slice(1).toLowerCase()).join(' '),
  }));

  const priorityOptions = Object.values(TaskPriorityValues).map(priority => ({
    value: priority,
    label: priority.charAt(0) + priority.slice(1).toLowerCase(),
  }));

  const handleClearFilters = () => {
    onSearch('');
    onStatusFilter(undefined);
    onPriorityFilter(undefined);
    onDateRangeChange(null);
  };

  const dates = [
    filters.dueDateFrom ? dayjs(filters.dueDateFrom) : null,
    filters.dueDateTo ? dayjs(filters.dueDateTo) : null,
  ] as [Dayjs | null, Dayjs | null];

  return (
    <div style={{ marginBottom: '16px' }}>
      <Row gutter={[16, 16]} align="middle">
        <Col xs={24} sm={12} md={6} lg={5} xl={4}>
          <Input
            placeholder="Search tasks..."
            prefix={<SearchOutlined />}
            value={filters.search || ''}
            onChange={(e) => onSearch(e.target.value)}
            allowClear
          />
        </Col>
        
        <Col xs={24} sm={12} md={6} lg={5} xl={4}>
          <Select
            placeholder="Status"
            style={{ width: '100%' }}
            allowClear
            value={filters.status || null}
            onChange={onStatusFilter}
            options={statusOptions}
          />
        </Col>
        
        <Col xs={24} sm={12} md={6} lg={5} xl={4}>
          <Select
            placeholder="Priority"
            style={{ width: '100%' }}
            allowClear
            value={filters.priority || null}
            onChange={onPriorityFilter}
            options={priorityOptions}
          />
        </Col>
        
        <Col xs={24} sm={12} md={6} lg={5} xl={6}>
          <RangePicker
            style={{ width: '100%' }}
            value={dates}
            onChange={onDateRangeChange}
            placeholder={['Start Date', 'End Date']}
          />
        </Col>
        
        <Col xs={24} sm={24} md={24} lg={4} xl={6} style={{ textAlign: 'right' }}>
          <Space>
            <Button 
              type="default" 
              icon={<ClearOutlined />} 
              onClick={handleClearFilters}
              disabled={!filters.search && !filters.status && !filters.priority && !filters.dueDateFrom}
            >
              Clear Filters
            </Button>
            <Button type="primary" icon={<FilterOutlined />}>
              Advanced
            </Button>
          </Space>
        </Col>
      </Row>
    </div>
  );
};

export default TaskFilters;
