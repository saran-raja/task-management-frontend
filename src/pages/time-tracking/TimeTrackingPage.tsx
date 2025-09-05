import React, { useState, useEffect } from 'react';
import { 
  Row, 
  Col, 
  Typography, 
  Card, 
  Statistic, 
  Progress, 
  Space, 
  Button, 
  Tabs, 
  Badge,
  Avatar,
  Tag,
  Divider,
  Select,
  DatePicker,
  Spin
} from 'antd';
import {
  ClockCircleOutlined,
  DashboardOutlined,
  BarChartOutlined,
  CalendarOutlined,
  TeamOutlined,
  TrophyOutlined,
  FireOutlined,
  DollarOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  StopOutlined,
  HistoryOutlined,
  UserOutlined
} from '@ant-design/icons';
import TimerWidget from '../../components/time-tracking/TimerWidget';
import TimeReportsPage from '../../components/time-tracking/TimeReportsPage';
import Timesheet from '../../components/time-tracking/Timesheet';
import {
  useGetCurrentSessionQuery,
  useGetUserTimeSessionsQuery,
  useGetProductivityAnalyticsQuery,
  useGetDailyTimesheetQuery,
  useGetWeeklyTimesheetQuery,
  useStartTimerMutation,
  useStopTimerMutation,
  usePauseTimerMutation,
  useResumeTimerMutation,
  TimeSession
} from '../../services/timeTrackingService';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { TabPane } = Tabs;

const TimeTrackingPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [currentTime, setCurrentTime] = useState(dayjs());

  // Real-time API queries
  const { data: currentSession, isLoading: isLoadingSession, refetch: refetchSession } = useGetCurrentSessionQuery();
  const { data: userSessions, isLoading: isLoadingSessions } = useGetUserTimeSessionsQuery({ page: 0, size: 10 });
  const { data: todayTimesheet, isLoading: isLoadingToday } = useGetDailyTimesheetQuery(dayjs().format('YYYY-MM-DD'));
  const { data: weeklyTimesheet, isLoading: isLoadingWeekly } = useGetWeeklyTimesheetQuery(dayjs().startOf('week').format('YYYY-MM-DD'));
  const { data: analyticsData, isLoading: isLoadingAnalytics } = useGetProductivityAnalyticsQuery({
    startDate: dayjs().subtract(7, 'days').format('YYYY-MM-DD'),
    endDate: dayjs().format('YYYY-MM-DD')
  });

  // Timer control mutations
  const [startTimer, { isLoading: isStarting }] = useStartTimerMutation();
  const [stopTimer, { isLoading: isStopping }] = useStopTimerMutation();
  const [pauseTimer, { isLoading: isPausing }] = usePauseTimerMutation();
  const [resumeTimer, { isLoading: isResuming }] = useResumeTimerMutation();

  // Real-time updates every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(dayjs());
      // Refetch current session to get real-time updates
      if (currentSession?.isActive) {
        refetchSession();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [currentSession?.isActive, refetchSession]);

  // Calculate real-time stats from API data
  const todayStats = {
    hoursWorked: todayTimesheet?.totalHours || 0,
    targetHours: 8,
    productivity: analyticsData ? Math.min((analyticsData.totalHours / (analyticsData.dailyProductivity.length * 8)) * 100, 100) : 0,
    billableHours: todayTimesheet?.billableHours || 0,
    tasksCompleted: Object.keys(todayTimesheet?.taskBreakdown || {}).length,
    activeTimer: currentSession?.isActive || false
  };

  const weekStats = {
    totalHours: weeklyTimesheet?.totalHours || 0,
    targetHours: 40,
    billableHours: weeklyTimesheet?.billableHours || 0,
    efficiency: analyticsData?.trends?.weekOverWeekChange ? Math.max(analyticsData.trends.weekOverWeekChange + 100, 0) : 0,
    projectsWorked: Object.keys(weeklyTimesheet?.projectBreakdown || {}).length,
    avgDailyHours: weeklyTimesheet?.totalHours ? weeklyTimesheet.totalHours / 7 : 0
  };

  // Transform API data to recent activity format
  const recentActivity = userSessions?.content?.slice(0, 4).map((session: TimeSession) => ({
    task: session.taskTitle,
    project: session.projectName || 'General',
    duration: session.hours ? `${session.hours.toFixed(1)}h` : 'In progress',
    status: session.status === 'ACTIVE' ? 'active' : 'completed',
    billable: session.isBillable
  })) || [];

  // Format current session time
  const formatSessionTime = (session: TimeSession | null) => {
    if (!session || !session.startTime) return '00:00:00';
    
    const start = dayjs(session.startTime);
    const now = currentTime;
    const diff = now.diff(start, 'second');
    
    const hours = Math.floor(diff / 3600);
    const minutes = Math.floor((diff % 3600) / 60);
    const seconds = diff % 60;
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const renderDashboard = () => (
    <div>
      {/* Header Section */}
      <div style={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '16px',
        padding: '32px',
        marginBottom: '24px',
        color: 'white'
      }}>
        <Row align="middle" justify="space-between">
          <Col>
            <Space direction="vertical" size="small">
              <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '16px' }}>
                {dayjs().format('dddd, MMMM D, YYYY')}
              </Text>
              <Title level={2} style={{ color: 'white', margin: 0 }}>
                Time Tracking Dashboard
              </Title>
              <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: '16px' }}>
                Track your productivity and manage your time effectively
              </Text>
            </Space>
          </Col>
          <Col>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '48px', fontWeight: 'bold', marginBottom: '8px' }}>
                {currentSession?.isActive ? formatSessionTime(currentSession) : `${todayStats.hoursWorked.toFixed(1)}h`}
              </div>
              <Text style={{ color: 'rgba(255,255,255,0.8)', marginBottom: '16px', display: 'block' }}>
                {currentSession?.isActive ? 'Current Session' : "Today's Progress"}
              </Text>
              
              {/* Timer Control Buttons */}
              <Space>
                {!currentSession?.isActive ? (
                  <Button
                    type="primary"
                    size="large"
                    icon={<PlayCircleOutlined />}
                    style={{
                      backgroundColor: 'rgba(255,255,255,0.2)',
                      borderColor: 'rgba(255,255,255,0.3)',
                      color: 'white',
                      fontWeight: 600,
                      height: '48px',
                      minWidth: '140px'
                    }}
                    loading={isStarting}
                    onClick={async () => {
                      try {
                        await startTimer({ taskId: 'default' }).unwrap();
                        refetchSession();
                      } catch (error: any) {
                        console.error('Failed to start timer:', error);
                      }
                    }}
                  >
                    Start Timer
                  </Button>
                ) : (
                  <>
                    {currentSession?.status === 'PAUSED' ? (
                      <Button
                        type="primary"
                        size="large"
                        icon={<PlayCircleOutlined />}
                        style={{
                          backgroundColor: '#10b981',
                          borderColor: '#10b981',
                          color: 'white',
                          fontWeight: 600,
                          height: '48px',
                          minWidth: '120px'
                        }}
                        loading={isResuming}
                        onClick={async () => {
                          try {
                            await resumeTimer().unwrap();
                            refetchSession();
                          } catch (error: any) {
                            console.error('Failed to resume timer:', error);
                          }
                        }}
                      >
                        Resume
                      </Button>
                    ) : (
                      <Button
                        size="large"
                        icon={<PauseCircleOutlined />}
                        style={{
                          backgroundColor: '#f59e0b',
                          borderColor: '#f59e0b',
                          color: 'white',
                          fontWeight: 600,
                          height: '48px',
                          minWidth: '120px'
                        }}
                        loading={isPausing}
                        onClick={async () => {
                          try {
                            await pauseTimer().unwrap();
                            refetchSession();
                          } catch (error: any) {
                            console.error('Failed to pause timer:', error);
                          }
                        }}
                      >
                        Pause
                      </Button>
                    )}
                    <Button
                      danger
                      size="large"
                      icon={<StopOutlined />}
                      style={{
                        backgroundColor: 'rgba(239, 68, 68, 0.9)',
                        borderColor: 'rgba(239, 68, 68, 0.9)',
                        color: 'white',
                        fontWeight: 600,
                        height: '48px',
                        minWidth: '120px'
                      }}
                      loading={isStopping}
                      onClick={async () => {
                        try {
                          await stopTimer().unwrap();
                          refetchSession();
                        } catch (error: any) {
                          console.error('Failed to stop timer:', error);
                        }
                      }}
                    >
                      Stop
                    </Button>
                  </>
                )}
              </Space>
            </div>
          </Col>
        </Row>
      </div>

      {/* Quick Stats Cards */}
      <Row gutter={[24, 24]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} lg={6}>
          <Card style={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
            <Statistic
              title="Today's Hours"
              value={todayStats.hoursWorked}
              precision={1}
              suffix={`/ ${todayStats.targetHours}h`}
              prefix={<ClockCircleOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff', fontSize: '24px', fontWeight: 'bold' }}
            />
            <Progress 
              percent={(todayStats.hoursWorked / todayStats.targetHours) * 100} 
              strokeColor="#1890ff"
              size="small"
              style={{ marginTop: '8px' }}
            />
          </Card>
        </Col>
        
        <Col xs={24} sm={12} lg={6}>
          <Card style={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
            <Statistic
              title="Productivity Score"
              value={todayStats.productivity}
              suffix="%"
              prefix={<TrophyOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a', fontSize: '24px', fontWeight: 'bold' }}
            />
            <div style={{ marginTop: '8px' }}>
              <Badge status="success" text="Excellent Performance" />
              {todayStats.productivity > 90 && <FireOutlined style={{ color: '#ff4d4f', marginLeft: '8px' }} />}
            </div>
          </Card>
        </Col>
        
        <Col xs={24} sm={12} lg={6}>
          <Card style={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
            <Statistic
              title="Billable Hours"
              value={todayStats.billableHours}
              precision={1}
              suffix="h"
              prefix={<DollarOutlined style={{ color: '#faad14' }} />}
              valueStyle={{ color: '#faad14', fontSize: '24px', fontWeight: 'bold' }}
            />
            <Text type="secondary" style={{ marginTop: '8px', display: 'block' }}>
              ${(todayStats.billableHours * 75).toFixed(0)} earned today
            </Text>
          </Card>
        </Col>
        
        <Col xs={24} sm={12} lg={6}>
          <Card style={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
            <Statistic
              title="Tasks Completed"
              value={todayStats.tasksCompleted}
              prefix={<BarChartOutlined style={{ color: '#722ed1' }} />}
              valueStyle={{ color: '#722ed1', fontSize: '24px', fontWeight: 'bold' }}
            />
            <Text type="secondary" style={{ marginTop: '8px', display: 'block' }}>
              2 in progress
            </Text>
          </Card>
        </Col>
      </Row>

      {/* Main Content Row */}
      <Row gutter={[24, 24]}>
        {/* Timer Widget */}
        <Col xs={24} lg={8}>
          <Card 
            title={
              <Space>
                <PlayCircleOutlined />
                <span>Active Timer</span>
                {todayStats.activeTimer && <Badge status="processing" text="Running" />}
              </Space>
            }
            style={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
          >
            <TimerWidget />
          </Card>
        </Col>

        {/* Recent Activity */}
        <Col xs={24} lg={16}>
          <Card 
            title={
              <Space>
                <HistoryOutlined />
                <span>Recent Activity</span>
              </Space>
            }
            extra={
              <Button type="link" size="small">View All</Button>
            }
            style={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
          >
            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {isLoadingSessions ? (
                <div style={{ textAlign: 'center', padding: '40px' }}>
                  <Spin size="large" />
                </div>
              ) : recentActivity.map((activity, index) => (
                <div key={index} style={{ 
                  padding: '16px', 
                  borderBottom: index < recentActivity.length - 1 ? '1px solid #f0f0f0' : 'none',
                  borderRadius: '8px',
                  marginBottom: '8px',
                  background: activity.status === 'active' ? '#f6ffed' : '#fafafa'
                }}>
                  <Row justify="space-between" align="middle">
                    <Col flex="auto">
                      <Space direction="vertical" size="small">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Text strong style={{ fontSize: '16px' }}>{activity.task}</Text>
                          {activity.status === 'active' && (
                            <Tag color="processing" icon={<PlayCircleOutlined />}>Active</Tag>
                          )}
                          {activity.billable && (
                            <Tag color="gold" icon={<DollarOutlined />}>Billable</Tag>
                          )}
                        </div>
                        <Text type="secondary">{activity.project}</Text>
                      </Space>
                    </Col>
                    <Col>
                      <Text strong style={{ fontSize: '18px', color: '#1890ff' }}>
                        {activity.duration}
                      </Text>
                    </Col>
                  </Row>
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>

      {/* Weekly Overview */}
      <Row gutter={[24, 24]} style={{ marginTop: '24px' }}>
        <Col span={24}>
          <Card 
            title={
              <Space>
                <CalendarOutlined />
                <span>Weekly Overview</span>
              </Space>
            }
            extra={
              <Space>
                <Select defaultValue="week" style={{ width: 120 }}>
                  <Select.Option value="week">This Week</Select.Option>
                  <Select.Option value="month">This Month</Select.Option>
                  <Select.Option value="quarter">This Quarter</Select.Option>
                </Select>
              </Space>
            }
            style={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
          >
            <Row gutter={[24, 16]}>
              <Col xs={24} sm={8}>
                <div style={{ textAlign: 'center', padding: '16px' }}>
                  <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#1890ff' }}>
                    {weekStats.totalHours}h
                  </div>
                  <Text type="secondary">Total Hours</Text>
                  <Progress 
                    percent={(weekStats.totalHours / weekStats.targetHours) * 100}
                    strokeColor="#1890ff"
                    size="small"
                    style={{ marginTop: '8px' }}
                  />
                </div>
              </Col>
              <Col xs={24} sm={8}>
                <div style={{ textAlign: 'center', padding: '16px' }}>
                  <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#52c41a' }}>
                    {weekStats.efficiency}%
                  </div>
                  <Text type="secondary">Efficiency</Text>
                  <div style={{ marginTop: '8px' }}>
                    <Badge status="success" text="Above Target" />
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={8}>
                <div style={{ textAlign: 'center', padding: '16px' }}>
                  <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#faad14' }}>
                    {weekStats.billableHours}h
                  </div>
                  <Text type="secondary">Billable Hours</Text>
                  <Text style={{ display: 'block', marginTop: '8px', color: '#faad14' }}>
                    ${(weekStats.billableHours * 75).toFixed(0)} earned
                  </Text>
                </div>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  );

  return (
    <div style={{ 
      padding: '24px',
      background: '#f5f7fa',
      minHeight: '100vh'
    }}>
      <Tabs 
        activeKey={activeTab} 
        onChange={setActiveTab}
        size="large"
        style={{ marginBottom: '24px' }}
        tabBarStyle={{
          background: 'white',
          borderRadius: '12px',
          padding: '8px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}
      >
        <TabPane 
          tab={
            <Space>
              <DashboardOutlined />
              <span>Dashboard</span>
            </Space>
          } 
          key="dashboard"
        >
          {renderDashboard()}
        </TabPane>
        
        <TabPane 
          tab={
            <Space>
              <CalendarOutlined />
              <span>Timesheets</span>
            </Space>
          } 
          key="timesheets"
        >
          <Card style={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
            <Timesheet />
          </Card>
        </TabPane>
        
        <TabPane 
          tab={
            <Space>
              <BarChartOutlined />
              <span>Reports</span>
            </Space>
          } 
          key="reports"
        >
          <Card style={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
            <TimeReportsPage />
          </Card>
        </TabPane>
      </Tabs>
    </div>
  );
};

export default TimeTrackingPage;
