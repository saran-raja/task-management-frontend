import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Button, 
  Typography, 
  Space, 
  Row, 
  Col, 
  Statistic, 
  Progress, 
  List, 
  Avatar, 
  Tag, 
  Tabs,
  Select,
  DatePicker,
  Table,
  Spin
} from 'antd';
import { 
  PlayCircleOutlined, 
  PauseCircleOutlined, 
  StopOutlined, 
  ClockCircleOutlined,
  BarChartOutlined,
  CalendarOutlined,
  UserOutlined,
  ProjectOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';
import { 
  useGetUserTimeSessionsQuery,
  useGetProductivityAnalyticsQuery,
  useStartTimerMutation,
  useStopTimerMutation,
  useGetCurrentSessionQuery
} from '../../services/timeTrackingService';
import { useGetTasksQuery } from '../../services/taskService';
import { useGetProjectsQuery } from '../../services/projectService';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;
const { RangePicker } = DatePicker;

interface TimerState {
  isRunning: boolean;
  taskId?: string;
  startTime?: string;
  elapsedTime: number;
}

const MobileStyleTimeTracking: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedTask, setSelectedTask] = useState<string | undefined>();
  const [selectedProject, setSelectedProject] = useState<string | undefined>();
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
    dayjs().startOf('week'),
    dayjs().endOf('week')
  ]);
  
  const [timer, setTimer] = useState<TimerState>({
    isRunning: false,
    elapsedTime: 0
  });

  // API Queries
  const { data: activeTimerData } = useGetCurrentSessionQuery();
  const { data: timeStats, isLoading: statsLoading } = useGetProductivityAnalyticsQuery({
    startDate: dateRange[0].format('YYYY-MM-DD'),
    endDate: dateRange[1].format('YYYY-MM-DD')
  });
  const { data: timeEntriesData, isLoading: entriesLoading } = useGetUserTimeSessionsQuery({
    page: 0,
    size: 20
  });
  const { data: tasksData } = useGetTasksQuery({ page: 0, size: 100 });
  const { data: projectsData } = useGetProjectsQuery({ page: 0, size: 100 });

  const [startTimer] = useStartTimerMutation();
  const [stopTimer] = useStopTimerMutation();

  const tasks = tasksData?.content || [];
  const projects = projectsData?.content || [];
  const timeEntries = timeEntriesData?.content || [];

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (activeTimerData?.isActive) {
      setTimer({
        isRunning: true,
        taskId: activeTimerData.taskId,
        startTime: activeTimerData.startTime,
        elapsedTime: 0
      });
      
      interval = setInterval(() => {
        if (activeTimerData.startTime) {
          const elapsed = Math.floor((Date.now() - new Date(activeTimerData.startTime).getTime()) / 1000);
          setTimer(prev => ({ ...prev, elapsedTime: elapsed }));
        }
      }, 1000);
    } else {
      setTimer({ isRunning: false, elapsedTime: 0 });
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeTimerData]);

  const handleStartTimer = async () => {
    if (!selectedTask) return;
    
    try {
      await startTimer({ taskId: selectedTask });
    } catch (error) {
      console.error('Failed to start timer:', error);
    }
  };

  const handleStopTimer = async () => {
    try {
      await stopTimer();
    } catch (error) {
      console.error('Failed to stop timer:', error);
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const getTaskName = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    return task?.title || 'Unknown Task';
  };

  const getProjectName = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    return project?.name || 'Unknown Project';
  };

  const isLoading = statsLoading || entriesLoading;

  return (
    <div style={{ background: '#f8fafc', minHeight: '100vh' }}>
      {/* Header */}
      <Card 
        style={{ 
          borderRadius: '0 0 16px 16px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          border: 'none',
          color: 'white'
        }}
        bodyStyle={{ padding: '20px' }}
      >
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <Title level={3} style={{ color: 'white', margin: 0 }}>
            Time Tracking
          </Title>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14px' }}>
            Track your productivity and manage time efficiently
          </Text>
        </div>

        {/* Timer Display */}
        <Card 
          style={{ 
            background: 'rgba(255,255,255,0.1)', 
            border: 'none',
            borderRadius: '16px',
            textAlign: 'center'
          }}
          bodyStyle={{ padding: '20px' }}
        >
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: 'white', marginBottom: '16px' }}>
            {formatTime(timer.elapsedTime)}
          </div>
          
          {timer.isRunning && timer.taskId && (
            <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: '14px', display: 'block', marginBottom: '16px' }}>
              Working on: {getTaskName(timer.taskId)}
            </Text>
          )}

          <Space>
            {!timer.isRunning ? (
              <>
                <Select
                  placeholder="Select a task"
                  style={{ width: 200, marginRight: 8 }}
                  value={selectedTask}
                  onChange={setSelectedTask}
                  size="large"
                >
                  {tasks.map(task => (
                    <Option key={task.id} value={task.id}>
                      {task.title}
                    </Option>
                  ))}
                </Select>
                <Button 
                  type="primary" 
                  icon={<PlayCircleOutlined />}
                  onClick={handleStartTimer}
                  disabled={!selectedTask}
                  size="large"
                  style={{ 
                    background: 'rgba(255,255,255,0.2)',
                    border: '1px solid rgba(255,255,255,0.3)',
                    borderRadius: '25px'
                  }}
                >
                  Start
                </Button>
              </>
            ) : (
              <Button 
                type="primary" 
                icon={<StopOutlined />}
                onClick={handleStopTimer}
                size="large"
                style={{ 
                  background: '#ff4d4f',
                  border: 'none',
                  borderRadius: '25px'
                }}
              >
                Stop Timer
              </Button>
            )}
          </Space>
        </Card>
      </Card>

      <div style={{ padding: '8px 16px' }}>
        <Tabs activeKey={activeTab} onChange={setActiveTab} centered>
          <TabPane tab={
            <Space>
              <BarChartOutlined />
              <span>Dashboard</span>
            </Space>
          } key="dashboard">
            {isLoading ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <Spin size="large" />
              </div>
            ) : (
              <>
                {/* Time Statistics */}
                <Row gutter={[12, 12]} style={{ marginBottom: '16px' }}>
                  <Col xs={12}>
                    <Card style={{ borderRadius: '12px', textAlign: 'center' }}>
                      <Statistic
                        title="Total Hours"
                        value={timeStats?.totalHours || 0}
                        precision={1}
                        suffix="h"
                        valueStyle={{ color: '#1890ff' }}
                      />
                    </Card>
                  </Col>
                  <Col xs={12}>
                    <Card style={{ borderRadius: '12px', textAlign: 'center' }}>
                      <Statistic
                        title="Billable Hours"
                        value={timeStats?.billableHours || 0}
                        precision={1}
                        suffix="h"
                        valueStyle={{ color: '#52c41a' }}
                      />
                    </Card>
                  </Col>
                  <Col xs={12}>
                    <Card style={{ borderRadius: '12px', textAlign: 'center' }}>
                      <Statistic
                        title="Total Sessions"
                        value={timeStats?.totalSessions || 0}
                        valueStyle={{ color: '#fa8c16' }}
                      />
                    </Card>
                  </Col>
                  <Col xs={12}>
                    <Card style={{ borderRadius: '12px', textAlign: 'center' }}>
                      <Statistic
                        title="Avg Hours/Day"
                        value={timeStats?.averageHoursPerDay || 0}
                        precision={1}
                        suffix="h"
                        valueStyle={{ color: '#722ed1' }}
                      />
                    </Card>
                  </Col>
                </Row>

                {/* Project Breakdown */}
                <Card 
                  title="Project Breakdown"
                  style={{ marginBottom: '16px', borderRadius: '12px' }}
                >
                  {timeStats?.projectBreakdown && timeStats.projectBreakdown.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {timeStats.projectBreakdown.map((project: any) => (
                        <div key={project.projectId}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                            <Text strong>{getProjectName(project.projectId)}</Text>
                            <Text>{formatDuration(project.totalHours * 60)}</Text>
                          </div>
                          <Progress 
                            percent={Math.round((project.totalHours / (timeStats?.totalHours || 1)) * 100)}
                            size="small"
                            strokeColor="#1890ff"
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <Text style={{ color: '#8c8c8c' }}>No time tracked yet</Text>
                  )}
                </Card>
              </>
            )}
          </TabPane>

          <TabPane tab={
            <Space>
              <CalendarOutlined />
              <span>Recent</span>
            </Space>
          } key="recent">
            <Card 
              title="Recent Time Entries"
              extra={
                <RangePicker
                  value={dateRange}
                  onChange={(dates) => dates && setDateRange([dates[0]!, dates[1]!])}
                  size="small"
                />
              }
              style={{ borderRadius: '12px' }}
            >
              {isLoading ? (
                <div style={{ textAlign: 'center', padding: '20px' }}>
                  <Spin />
                </div>
              ) : (
                <List
                  dataSource={timeEntries}
                  renderItem={(entry: any) => (
                    <List.Item style={{ padding: '12px 0' }}>
                      <List.Item.Meta
                        avatar={
                          <Avatar 
                            icon={<CheckCircleOutlined />} 
                            style={{ backgroundColor: '#52c41a' }}
                          />
                        }
                        title={
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Text strong style={{ fontSize: '14px' }}>
                              {getTaskName(entry.taskId)}
                            </Text>
                            <Text style={{ fontSize: '12px', color: '#8c8c8c' }}>
                              {formatDuration(entry.duration)}
                            </Text>
                          </div>
                        }
                        description={
                          <div>
                            <Text style={{ fontSize: '12px', color: '#595959' }}>
                              {getProjectName(entry.projectId)}
                            </Text>
                            <br />
                            <Space size="small">
                              <ClockCircleOutlined style={{ fontSize: '11px', color: '#bfbfbf' }} />
                              <Text style={{ fontSize: '11px', color: '#bfbfbf' }}>
                                {dayjs(entry.startTime).format('MMM DD, HH:mm')} - {dayjs(entry.endTime).format('HH:mm')}
                              </Text>
                              {entry.isBillable && (
                                <Tag color="green">Billable</Tag>
                              )}
                            </Space>
                          </div>
                        }
                      />
                    </List.Item>
                  )}
                />
              )}
            </Card>
          </TabPane>
        </Tabs>

        {/* Bottom Spacing */}
        <div style={{ height: '32px' }} />
      </div>
    </div>
  );
};

export default MobileStyleTimeTracking;
