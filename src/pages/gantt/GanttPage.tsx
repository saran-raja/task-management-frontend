import React, { useState, useEffect } from 'react';
import { Card, Typography, Button, Space, message, Spin } from 'antd';
import { CalendarOutlined, ProjectOutlined, ReloadOutlined } from '@ant-design/icons';
import GanttChart from '../../components/charts/GanttChart';
import { useGetProjectsQuery } from '../../services/projectService';
import { useGetTasksQuery } from '../../services/taskService';
import dayjs from 'dayjs';

const { Title } = Typography;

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

const GanttPage: React.FC = () => {
  const [ganttTasks, setGanttTasks] = useState<GanttTask[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch projects and tasks
  const { data: projectsData, isLoading: projectsLoading } = useGetProjectsQuery({
    page: 0,
    size: 100
  });

  const { data: tasksData, isLoading: tasksLoading, refetch: refetchTasks } = useGetTasksQuery({
    page: 0,
    size: 1000
  });

  // Transform API data to Gantt format
  useEffect(() => {
    if (projectsData && tasksData) {
      setIsLoading(true);
      
      const projectMap = new Map();
      projectsData.content?.forEach(project => {
        projectMap.set(project.id, project.name);
      });

      const transformedTasks: GanttTask[] = tasksData.content?.map(task => ({
        id: task.id,
        name: task.title || 'Untitled Task',
        startDate: task.createdAt || dayjs().format('YYYY-MM-DD'),
        endDate: task.dueDate || dayjs().add(7, 'days').format('YYYY-MM-DD'),
        progress: task.status === 'DONE' ? 100 : 
                 task.status === 'IN_PROGRESS' ? 50 : 0,
        status: task.status as 'TODO' | 'IN_PROGRESS' | 'DONE' | 'BLOCKED' || 'TODO',
        priority: task.priority as 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT' || 'MEDIUM',
        assignee: task.assignee ? {
          id: task.assignee.id,
          name: `${task.assignee.firstName || ''} ${task.assignee.lastName || ''}`.trim() || 'Unknown User',
          avatar: task.assignee.avatarUrl
        } : undefined,
        projectId: task.projectId,
        projectName: projectMap.get(task.projectId) || 'Unknown Project',
        dependencies: []
      })) || [];

      setGanttTasks(transformedTasks);
      setIsLoading(false);
    }
  }, [projectsData, tasksData]);

  const handleTaskUpdate = (taskId: string, updates: Partial<GanttTask>) => {
    setGanttTasks(prev => 
      prev.map(task => 
        task.id === taskId ? { ...task, ...updates } : task
      )
    );
    message.success('Task updated successfully');
  };

  const handleRefresh = () => {
    refetchTasks();
    message.info('Refreshing timeline data...');
  };

  if (projectsLoading || tasksLoading || isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '60vh' 
      }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '24px' 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <CalendarOutlined style={{ fontSize: '24px', color: '#1890ff' }} />
          <Title level={2} style={{ margin: 0 }}>
            Project Timeline
          </Title>
        </div>
        <Space>
          <Button 
            icon={<ReloadOutlined />} 
            onClick={handleRefresh}
          >
            Refresh
          </Button>
        </Space>
      </div>

      <GanttChart 
        tasks={ganttTasks}
        onTaskUpdate={handleTaskUpdate}
        height={700}
      />

      {/* Summary Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '16px',
        marginTop: '24px'
      }}>
        <Card size="small">
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#1890ff' }}>
              {ganttTasks.length}
            </div>
            <div style={{ color: '#8c8c8c' }}>Total Tasks</div>
          </div>
        </Card>
        
        <Card size="small">
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#52c41a' }}>
              {ganttTasks.filter(t => t.status === 'DONE').length}
            </div>
            <div style={{ color: '#8c8c8c' }}>Completed</div>
          </div>
        </Card>
        
        <Card size="small">
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#faad14' }}>
              {ganttTasks.filter(t => t.status === 'IN_PROGRESS').length}
            </div>
            <div style={{ color: '#8c8c8c' }}>In Progress</div>
          </div>
        </Card>
        
        <Card size="small">
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ff4d4f' }}>
              {ganttTasks.filter(t => t.status === 'BLOCKED').length}
            </div>
            <div style={{ color: '#8c8c8c' }}>Blocked</div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default GanttPage;
