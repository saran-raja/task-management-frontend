import React, { useState, useEffect, useMemo } from 'react';
import { Card, Typography, Select, DatePicker, Button, Space, Tooltip, Progress, Tag } from 'antd';
import { 
  CalendarOutlined, 
  UserOutlined, 
  ClockCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  PlayCircleOutlined
} from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import weekOfYear from 'dayjs/plugin/weekOfYear';

dayjs.extend(weekOfYear);

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

interface GanttTask {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  progress: number;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE' | 'BLOCKED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  assignee?: {
    id: string;
    name: string;
    avatar?: string;
  };
  projectId?: string;
  projectName?: string;
  dependencies?: string[];
}

interface GanttChartProps {
  tasks: GanttTask[];
  onTaskUpdate?: (taskId: string, updates: Partial<GanttTask>) => void;
  height?: number;
}

const GanttChart: React.FC<GanttChartProps> = ({ 
  tasks = [], 
  onTaskUpdate,
  height = 600 
}) => {
  const [viewRange, setViewRange] = useState<[Dayjs, Dayjs]>([
    dayjs().subtract(1, 'month'),
    dayjs().add(2, 'months')
  ]);
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [zoom, setZoom] = useState<'days' | 'weeks' | 'months'>('weeks');

  // Get unique projects
  const projects = useMemo(() => {
    const projectMap = new Map();
    tasks.forEach(task => {
      if (task.projectId && task.projectName) {
        projectMap.set(task.projectId, task.projectName);
      }
    });
    return Array.from(projectMap.entries()).map(([id, name]) => ({ id, name }));
  }, [tasks]);

  // Filter tasks based on selected project
  const filteredTasks = useMemo(() => {
    return selectedProject === 'all' 
      ? tasks 
      : tasks.filter(task => task.projectId === selectedProject);
  }, [tasks, selectedProject]);

  // Generate time scale based on zoom level
  const generateTimeScale = () => {
    const [start, end] = viewRange;
    const timeUnits = [];
    let current = start.clone();

    while (current.isBefore(end) || current.isSame(end)) {
      timeUnits.push(current.clone());
      current = current.add(1, zoom === 'days' ? 'day' : zoom === 'weeks' ? 'week' : 'month');
    }

    return timeUnits;
  };

  const timeScale = generateTimeScale();

  // Calculate task position and width
  const getTaskPosition = (task: GanttTask) => {
    const [rangeStart] = viewRange;
    const taskStart = dayjs(task.startDate);
    const taskEnd = dayjs(task.endDate);
    const totalDays = viewRange[1].diff(rangeStart, 'days');
    
    const startOffset = Math.max(0, taskStart.diff(rangeStart, 'days'));
    const duration = taskEnd.diff(taskStart, 'days') + 1;
    
    const leftPercent = (startOffset / totalDays) * 100;
    const widthPercent = (duration / totalDays) * 100;
    
    return {
      left: `${leftPercent}%`,
      width: `${Math.max(widthPercent, 2)}%` // Minimum 2% width for visibility
    };
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'TODO': return '#d9d9d9';
      case 'IN_PROGRESS': return '#1890ff';
      case 'DONE': return '#52c41a';
      case 'BLOCKED': return '#ff4d4f';
      default: return '#d9d9d9';
    }
  };

  // Get priority color
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'LOW': return '#52c41a';
      case 'MEDIUM': return '#faad14';
      case 'HIGH': return '#fa8c16';
      case 'URGENT': return '#ff4d4f';
      default: return '#d9d9d9';
    }
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'TODO': return <ClockCircleOutlined />;
      case 'IN_PROGRESS': return <PlayCircleOutlined />;
      case 'DONE': return <CheckCircleOutlined />;
      case 'BLOCKED': return <ExclamationCircleOutlined />;
      default: return <ClockCircleOutlined />;
    }
  };

  return (
    <Card 
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CalendarOutlined />
          <Title level={4} style={{ margin: 0 }}>Project Timeline</Title>
        </div>
      }
      extra={
        <Space>
          <Select
            value={selectedProject}
            onChange={setSelectedProject}
            style={{ width: 200 }}
            placeholder="Select Project"
          >
            <Select.Option value="all">All Projects</Select.Option>
            {projects.map(project => (
              <Select.Option key={project.id} value={project.id}>
                {project.name}
              </Select.Option>
            ))}
          </Select>
          <RangePicker
            value={viewRange}
            onChange={(dates) => dates && setViewRange(dates as [Dayjs, Dayjs])}
            style={{ width: 280 }}
          />
          <Select
            value={zoom}
            onChange={setZoom}
            style={{ width: 100 }}
          >
            <Select.Option value="days">Days</Select.Option>
            <Select.Option value="weeks">Weeks</Select.Option>
            <Select.Option value="months">Months</Select.Option>
          </Select>
        </Space>
      }
      style={{ height }}
    >
      <div style={{ height: height - 120, overflow: 'auto' }}>
        {/* Time Scale Header */}
        <div style={{ 
          display: 'flex', 
          borderBottom: '2px solid #f0f0f0',
          marginBottom: '16px',
          paddingBottom: '8px',
          position: 'sticky',
          top: 0,
          backgroundColor: 'white',
          zIndex: 10
        }}>
          <div style={{ width: '300px', flexShrink: 0, fontWeight: 'bold' }}>
            Task
          </div>
          <div style={{ flex: 1, position: 'relative' }}>
            <div style={{ display: 'flex', height: '40px' }}>
              {timeScale.map((time, index) => (
                <div
                  key={index}
                  style={{
                    flex: 1,
                    borderLeft: index > 0 ? '1px solid #f0f0f0' : 'none',
                    padding: '8px 4px',
                    fontSize: '12px',
                    textAlign: 'center',
                    backgroundColor: '#fafafa'
                  }}
                >
                  {zoom === 'days' 
                    ? time.format('DD/MM')
                    : zoom === 'weeks' 
                    ? `W${time.week()}`
                    : time.format('MMM YY')
                  }
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Task Rows */}
        {filteredTasks.map((task, index) => {
          const position = getTaskPosition(task);
          
          return (
            <div
              key={task.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                minHeight: '60px',
                borderBottom: '1px solid #f0f0f0',
                backgroundColor: index % 2 === 0 ? '#fafafa' : 'white'
              }}
            >
              {/* Task Info */}
              <div style={{ 
                width: '300px', 
                flexShrink: 0, 
                padding: '12px',
                borderRight: '1px solid #f0f0f0'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  {getStatusIcon(task.status)}
                  <Text strong style={{ fontSize: '14px' }}>
                    {task.name}
                  </Text>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <Tag 
                    color={getPriorityColor(task.priority)}
                    style={{ fontSize: '10px', margin: 0 }}
                  >
                    {task.priority}
                  </Tag>
                  <Tag 
                    color={getStatusColor(task.status)}
                    style={{ fontSize: '10px', margin: 0 }}
                  >
                    {task.status}
                  </Tag>
                </div>
                {task.assignee && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <UserOutlined style={{ fontSize: '12px', color: '#8c8c8c' }} />
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                      {task.assignee.name}
                    </Text>
                  </div>
                )}
                {task.projectName && (
                  <Text type="secondary" style={{ fontSize: '11px', display: 'block' }}>
                    {task.projectName}
                  </Text>
                )}
              </div>

              {/* Timeline */}
              <div style={{ 
                flex: 1, 
                position: 'relative', 
                height: '40px',
                display: 'flex',
                alignItems: 'center'
              }}>
                {/* Grid Lines */}
                {timeScale.map((_, index) => (
                  <div
                    key={index}
                    style={{
                      position: 'absolute',
                      left: `${(index / timeScale.length) * 100}%`,
                      top: 0,
                      bottom: 0,
                      borderLeft: index > 0 ? '1px solid #f0f0f0' : 'none',
                      width: '1px'
                    }}
                  />
                ))}

                {/* Task Bar */}
                <Tooltip
                  title={
                    <div>
                      <div><strong>{task.name}</strong></div>
                      <div>Start: {dayjs(task.startDate).format('MMM DD, YYYY')}</div>
                      <div>End: {dayjs(task.endDate).format('MMM DD, YYYY')}</div>
                      <div>Progress: {task.progress}%</div>
                      <div>Status: {task.status}</div>
                    </div>
                  }
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: position.left,
                      width: position.width,
                      height: '24px',
                      backgroundColor: getStatusColor(task.status),
                      borderRadius: '12px',
                      border: `2px solid ${getPriorityColor(task.priority)}`,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      overflow: 'hidden'
                    }}
                  >
                    {/* Progress Bar */}
                    <div
                      style={{
                        width: `${task.progress}%`,
                        height: '100%',
                        backgroundColor: `${getStatusColor(task.status)}dd`,
                        borderRadius: '10px'
                      }}
                    />
                    
                    {/* Progress Text */}
                    <div
                      style={{
                        position: 'absolute',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        fontSize: '10px',
                        fontWeight: 'bold',
                        color: 'white',
                        textShadow: '1px 1px 1px rgba(0,0,0,0.5)'
                      }}
                    >
                      {task.progress}%
                    </div>
                  </div>
                </Tooltip>
              </div>
            </div>
          );
        })}

        {filteredTasks.length === 0 && (
          <div style={{ 
            textAlign: 'center', 
            padding: '60px 20px',
            color: '#8c8c8c'
          }}>
            <CalendarOutlined style={{ fontSize: '48px', marginBottom: '16px' }} />
            <div>No tasks found for the selected criteria</div>
          </div>
        )}
      </div>
    </Card>
  );
};

export default GanttChart;
