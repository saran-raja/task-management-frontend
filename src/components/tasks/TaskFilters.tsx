import React, { useState, useEffect } from 'react';
import { Row, Col, Input, Select, Space, Form, Divider, Badge } from 'antd';
import { AppButton as Button, AppCard as Card } from '../../ui';
import { SearchOutlined, FilterOutlined, CloseOutlined, SyncOutlined } from '@ant-design/icons';
import { TaskStatus, TaskPriority } from '../../types/task.types';
import { getStatusColor, getPriorityColor } from '../../utils/taskUtils';
import dayjs from 'dayjs';

const { Search } = Input;
const { Option } = Select;

interface TaskFiltersProps {
  onFilterChange: (filters: any) => void;
  onSearch: (search: string) => void;
  onReset: () => void;
  loading?: boolean;
  initialFilters?: {
    status?: TaskStatus;
    priority?: TaskPriority;
    search?: string;
  };
  showViewToggle?: boolean;
  viewMode?: 'list' | 'kanban';
  onViewModeChange?: (mode: 'list' | 'kanban') => void;
}

const TaskFilters: React.FC<TaskFiltersProps> = ({
  onFilterChange,
  onSearch,
  onReset,
  loading = false,
  initialFilters = {},
  showViewToggle = true,
  viewMode = 'list',
  onViewModeChange
}) => {
  const [form] = Form.useForm();
  const [showFilters, setShowFilters] = useState(false);
  const [searchText, setSearchText] = useState(initialFilters.search || '');

  useEffect(() => {
    form.setFieldsValue({
      status: initialFilters.status,
      priority: initialFilters.priority,
    });
  }, [initialFilters, form]);

  const handleSearch = (value: string) => {
    setSearchText(value);
    onSearch(value);
  };

  const handleFilterChange = (changedValues: any, allValues: any) => {
    onFilterChange({
      ...allValues,
      search: searchText,
    });
  };

  const handleReset = () => {
    form.resetFields();
    setSearchText('');
    onReset();
  };

  return (
    <Card size="small" className="task-filters" bodyStyle={{ padding: '16px' }}>
      <Row gutter={16} align="middle">
        <Col flex="auto">
          <Search
            placeholder="Search tasks..."
            allowClear
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onSearch={handleSearch}
            style={{ maxWidth: 400 }}
            enterButton={<SearchOutlined />}
            loading={loading}
          />
        </Col>
        
        <Col>
          <Space>
            {showViewToggle && onViewModeChange && (
              <Button.Group>
                <Button 
                  type={viewMode === 'list' ? 'primary' : 'default'}
                  onClick={() => onViewModeChange('list')}
                >
                  List View
                </Button>
                <Button 
                  type={viewMode === 'kanban' ? 'primary' : 'default'}
                  onClick={() => onViewModeChange('kanban')}
                >
                  Kanban View
                </Button>
              </Button.Group>
            )}
            
            <Button 
              type={showFilters ? 'default' : 'primary'}
              icon={showFilters ? <CloseOutlined /> : <FilterOutlined />}
              onClick={() => setShowFilters(!showFilters)}
            >
              {showFilters ? 'Hide Filters' : 'Filters'}
            </Button>
            
            {(showFilters || Object.values(initialFilters).some(Boolean)) && (
              <Button icon={<SyncOutlined />} onClick={handleReset} disabled={loading}>
                Reset
              </Button>
            )}
          </Space>
        </Col>
      </Row>
      
      {showFilters && (
        <div className="filters-content">
          <Divider style={{ margin: '16px 0' }} />
          
          <Form
            form={form}
            layout="vertical"
            onValuesChange={handleFilterChange}
            initialValues={{
              status: initialFilters.status,
              priority: initialFilters.priority,
            }}
          >
            <Row gutter={16}>
              <Col xs={24} sm={12} md={8}>
                <Form.Item name="status" label="Status">
                  <Select placeholder="Filter by status" allowClear loading={loading}>
                    {Object.values(TaskStatus).map(status => (
                      <Option key={status} value={status}>
                        <Badge color={getStatusColor(status)} text={status.replace('_', ' ')} />
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              
              <Col xs={24} sm={12} md={8}>
                <Form.Item name="priority" label="Priority">
                  <Select placeholder="Filter by priority" allowClear loading={loading}>
                    {Object.entries(TaskPriority).map(([key, value]) => (
                      <Option key={value} value={value}>
                        <Badge color={getPriorityColor(value)} text={key} />
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </div>
      )}
    </Card>
  );
};

export default TaskFilters;
