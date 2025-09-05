import React, { useState, useEffect } from 'react';
import {
  Button,
  Card,
  Typography,
  Space,
  Statistic,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  Switch,
  message,
  Spin,
  Tag,
  Progress,
  Tooltip,
  Row,
  Col,
  Divider,
  Badge,
  Alert,
  Descriptions,
  Timeline,
  DatePicker,
} from 'antd';
import {
  PlayCircleOutlined,
  PauseCircleOutlined,
  StopOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  EditOutlined,
  PlusOutlined,
  BarChartOutlined,
  CalendarOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  HistoryOutlined,
  TrophyOutlined,
  FireOutlined,
} from '@ant-design/icons';
import {
  useStartTaskTimerMutation,
  useStopTaskTimerMutation,
  usePauseTaskTimerMutation,
  useResumeTaskTimerMutation,
  useGetCurrentTaskTimerQuery,
  useCreateTimeSessionMutation,
  useGetTaskTimeSessionsQuery,
  useGetTaskTotalTimeQuery,
  TimeSession,
  TimeSessionRequest,
} from '../../services/timeTrackingService';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';

dayjs.extend(duration);

const { Title, Text } = Typography;
const { Option } = Select;

interface EnterpriseTimeTrackerProps {
  taskId: string;
  taskTitle?: string;
  showManualEntry?: boolean;
  showAnalytics?: boolean;
  showHistory?: boolean;
}

const EnterpriseTimeTracker: React.FC<EnterpriseTimeTrackerProps> = ({ 
  taskId, 
  taskTitle,
  showManualEntry = true,
  showAnalytics = true,
  showHistory = true
}) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [activeTab, setActiveTab] = useState('timer');
  const [form] = Form.useForm();

  // Enhanced API hooks with proper polling and refetch intervals
  const { data: runningTimerData, isLoading: isLoadingTimer, refetch: refetchTimer } = useGetCurrentTaskTimerQuery(taskId, {
    pollingInterval: 5000, // Poll every 5 seconds for real-time updates
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });
  const { data: taskSessions, isLoading: isLoadingSessions, refetch: refetchSessions } = useGetTaskTimeSessionsQuery(taskId);
  const { data: taskTotalTime, isLoading: isLoadingTotal, refetch: refetchTotalTime } = useGetTaskTotalTimeQuery(taskId);
  
  const [startTimer, { isLoading: isStarting }] = useStartTaskTimerMutation();
  const [stopTimer, { isLoading: isStopping }] = useStopTaskTimerMutation();
  const [pauseTimer, { isLoading: isPausing }] = usePauseTaskTimerMutation();
  const [resumeTimer, { isLoading: isResuming }] = useResumeTaskTimerMutation();
  const [createTimeSession, { isLoading: isCreating }] = useCreateTimeSessionMutation();

  const runningTimer = runningTimerData;
  const isRunning = runningTimer?.status === 'ACTIVE' && runningTimer?.taskId === taskId;
  const isPaused = runningTimer?.status === 'PAUSED' && runningTimer?.taskId === taskId;

  // Enhanced real-time timer updates with better synchronization
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRunning && runningTimer) {
      const updateTimer = () => {
        const startTime = dayjs(runningTimer.startTime);
        const now = dayjs();
        const diff = now.diff(startTime, 'second');
        setCurrentTime(diff);
      };
      
      // Update immediately
      updateTimer();
      
      // Then update every second
      interval = setInterval(updateTimer, 1000);
    } else if (isPaused && runningTimer) {
      // For paused timers, show the accumulated time
      if (runningTimer.durationSeconds) {
        setCurrentTime(runningTimer.durationSeconds);
      }
    } else {
      setCurrentTime(0);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, isPaused, runningTimer]);

  // Refetch data when timer state changes
  useEffect(() => {
    if (runningTimer) {
      refetchSessions();
      refetchTotalTime();
    }
  }, [runningTimer?.status, refetchSessions, refetchTotalTime]);

  const handleStartTimer = async () => {
    try {
      const result = await startTimer(taskId).unwrap();
      message.success('Timer started successfully');
      // Immediately refetch to get the latest timer state
      await refetchTimer();
      await refetchSessions();
      await refetchTotalTime();
    } catch (error: any) {
      console.error('Timer start error:', error);
      if (error?.status === 409) {
        message.warning('A timer is already running. Please stop the current timer first.');
      } else {
        message.error(error?.data?.message || 'Failed to start timer');
      }
    }
  };

  const handlePauseTimer = async () => {
    try {
      const result = await pauseTimer(taskId).unwrap();
      message.success('Timer paused successfully');
      // Immediately refetch to get the latest timer state
      await refetchTimer();
      await refetchSessions();
      await refetchTotalTime();
    } catch (error: any) {
      message.error(error?.data?.message || 'Failed to pause timer');
    }
  };

  const handleResumeTimer = async () => {
    try {
      const result = await resumeTimer(taskId).unwrap();
      message.success('Timer resumed successfully');
      // Immediately refetch to get the latest timer state
      await refetchTimer();
      await refetchSessions();
      await refetchTotalTime();
    } catch (error: any) {
      message.error(error?.data?.message || 'Failed to resume timer');
    }
  };

  const handleStopTimer = async () => {
    try {
      const result = await stopTimer(taskId).unwrap();
      message.success('Timer stopped and session completed');
      // Immediately refetch to get the latest timer state
      await refetchTimer();
      await refetchSessions();
      await refetchTotalTime();
    } catch (error: any) {
      message.error(error?.data?.message || 'Failed to stop timer');
    }
  };

  const handleManualEntry = () => {
    setIsModalVisible(true);
    form.resetFields();
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      const timeSession: TimeSessionRequest = {
        taskId,
        ...values,
      };

      const result = await createTimeSession(timeSession).unwrap();
      message.success('Time entry created successfully');
      setIsModalVisible(false);
      form.resetFields();
      
      // Refetch data to reflect the new manual entry
      await refetchSessions();
      await refetchTotalTime();
    } catch (error: any) {
      if (error?.data?.message) {
        message.error(error.data.message);
      } else {
        message.error('Failed to create time entry');
      }
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    } else {
      return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
  };

  const getTimerColor = () => {
    if (isRunning) return '#52c41a';
    if (isPaused) return '#faad14';
    return '#d9d9d9';
  };

  const getProductivityScore = () => {
    if (!taskTotalTime?.totalHours) return 0;
    const target = 8; // 8 hours target
    return Math.min((taskTotalTime.totalHours / target) * 100, 100);
  };

  const renderTimerControls = () => (
    <Row gutter={[16, 16]} justify="center">
      <Col>
        {!isRunning && !isPaused ? (
          <Button
            type="primary"
            size="large"
            icon={<PlayCircleOutlined />}
            loading={isStarting}
            onClick={handleStartTimer}
            style={{ minWidth: 120, height: 50 }}
          >
            Start Timer
          </Button>
        ) : (
          <Space size="middle">
            {isRunning && (
              <Button
                size="large"
                icon={<PauseCircleOutlined />}
                loading={isPausing}
                onClick={handlePauseTimer}
                style={{ minWidth: 100, height: 50 }}
              >
                Pause
              </Button>
            )}
            
            {isPaused && (
              <Button
                type="primary"
                size="large"
                icon={<PlayCircleOutlined />}
                loading={isResuming}
                onClick={handleResumeTimer}
                style={{ minWidth: 100, height: 50 }}
              >
                Resume
              </Button>
            )}
            
            <Button
              danger
              size="large"
              icon={<StopOutlined />}
              loading={isStopping}
              onClick={handleStopTimer}
              style={{ minWidth: 120, height: 50 }}
            >
              Complete
            </Button>
          </Space>
        )}
      </Col>
    </Row>
  );

  const renderAnalytics = () => (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={6}>
        <Statistic
          title="Total Time"
          value={taskTotalTime?.totalHours || 0}
          precision={2}
          suffix="hrs"
          prefix={<ClockCircleOutlined />}
        />
      </Col>
      <Col xs={24} sm={6}>
        <Statistic
          title="Sessions"
          value={taskTotalTime?.totalSessions || 0}
          prefix={<HistoryOutlined />}
        />
      </Col>
      <Col xs={24} sm={6}>
        <div>
          <Text strong>Productivity</Text>
          <Progress
            percent={getProductivityScore()}
            size="small"
            status={getProductivityScore() > 75 ? 'success' : getProductivityScore() > 50 ? 'normal' : 'exception'}
            strokeColor={getProductivityScore() > 75 ? '#52c41a' : getProductivityScore() > 50 ? '#1890ff' : '#ff4d4f'}
          />
        </div>
      </Col>
      <Col xs={24} sm={6}>
        <div>
          <Text strong>Efficiency</Text>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {getProductivityScore() > 75 ? (
              <Badge status="success" text="Excellent" />
            ) : getProductivityScore() > 50 ? (
              <Badge status="processing" text="Good" />
            ) : (
              <Badge status="warning" text="Needs Focus" />
            )}
            {getProductivityScore() > 75 && <TrophyOutlined style={{ color: '#faad14' }} />}
          </div>
        </div>
      </Col>
    </Row>
  );

  const renderSessionHistory = () => (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text strong>All Time Entries ({taskSessions?.length || 0})</Text>
        <Text type="secondary">
          Total: {taskTotalTime?.totalHours?.toFixed(2) || '0.00'}h
        </Text>
      </div>
      
      {taskSessions?.length ? (
        <Timeline
          items={taskSessions.map((session: TimeSession) => ({
            color: session.status === 'COMPLETED' ? 'green' : session.status === 'ACTIVE' ? 'blue' : 'orange',
            children: (
              <div style={{ marginBottom: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <Text strong>{dayjs(session.startTime).format('MMM D, HH:mm')}</Text>
                  <Badge 
                    status={session.status === 'COMPLETED' ? 'success' : session.status === 'ACTIVE' ? 'processing' : 'warning'} 
                    text={session.status} 
                  />
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <Text type="secondary">
                    Duration: {session.hours ? `${session.hours.toFixed(2)}h` : 'In progress'}
                  </Text>
                  <Text type="secondary" style={{ fontSize: '12px' }}>
                    {session.sessionType || 'AUTOMATIC'}
                  </Text>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                  {session.isBillable && (
                    <Tag color="gold" size="small" icon={<DollarOutlined />}>
                      ${session.billableAmount?.toFixed(2) || '0.00'}
                    </Tag>
                  )}
                  {session.endTime && (
                    <Tag color="blue" size="small">
                      {dayjs(session.startTime).format('HH:mm')} - {dayjs(session.endTime).format('HH:mm')}
                    </Tag>
                  )}
                </div>

                {session.description && (
                  <div style={{ marginTop: 4 }}>
                    <Text italic style={{ fontSize: '12px', color: '#666' }}>
                      "{session.description}"
                    </Text>
                  </div>
                )}
              </div>
            ),
          }))}
        />
      ) : (
        <Alert
          message="No time entries yet"
          description="Start tracking time or add manual entries to see your work history."
          type="info"
          showIcon
          icon={<ClockCircleOutlined />}
        />
      )}
    </div>
  );

  if (isLoadingTimer) {
    return (
      <Card title="Enterprise Time Tracker" loading>
        <Spin />
      </Card>
    );
  }

  return (
    <>
      {/* Action Buttons */}
      <Space direction="vertical" style={{ width: '100%', marginBottom: 16 }} size="small">
        {showManualEntry && (
          <Button 
            type="default"
            size="large"
            icon={<EditOutlined />} 
            onClick={handleManualEntry}
            style={{ 
              width: '100%', 
              height: 48,
              borderRadius: 8,
              backgroundColor: '#1f2937',
              color: 'white',
              border: 'none',
              fontWeight: 500
            }}
          >
            Manual Entry
          </Button>
        )}
        {showAnalytics && (
          <Button
            icon={<BarChartOutlined />}
            onClick={() => setActiveTab(activeTab === 'analytics' ? 'timer' : 'analytics')}
            style={{ 
              width: '100%', 
              height: 48,
              borderRadius: 8,
              backgroundColor: 'white',
              color: '#1f2937',
              border: '1px solid #e5e7eb',
              fontWeight: 500
            }}
          >
            Analytics
          </Button>
        )}
      </Space>

      {/* Tab Navigation */}
      <div style={{ 
        display: 'flex', 
        marginBottom: 16, 
        backgroundColor: '#f9fafb', 
        borderRadius: 8, 
        padding: 4 
      }}>
        {[
          { key: 'timer', label: 'Timer' },
          ...(showAnalytics ? [{ key: 'analytics', label: 'Analytics' }] : []),
          ...(showHistory ? [{ key: 'history', label: 'History' }] : [])
        ].map(tab => (
          <Button
            key={tab.key}
            type={activeTab === tab.key ? 'primary' : 'text'}
            onClick={() => setActiveTab(tab.key)}
            style={{
              flex: 1,
              height: 36,
              borderRadius: 6,
              border: 'none',
              fontWeight: 500,
              backgroundColor: activeTab === tab.key ? 'white' : 'transparent',
              color: activeTab === tab.key ? '#1f2937' : '#6b7280',
              boxShadow: activeTab === tab.key ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
            }}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {/* Timer Card */}
      <Card
        style={{
          backgroundColor: '#f3f4f6',
          border: 'none',
          borderRadius: 12,
          marginBottom: 16
        }}
        bodyStyle={{
          padding: 24,
          textAlign: 'center'
        }}
      >
        {activeTab === 'timer' && (
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            <div>
              <Text style={{ 
                color: '#8b5cf6', 
                fontSize: 14, 
                fontWeight: 500,
                display: 'block',
                marginBottom: 8
              }}>
                Current Session
              </Text>
              <div style={{ 
                fontSize: '48px', 
                fontWeight: 'bold', 
                color: '#8b5cf6',
                fontFamily: 'monospace',
                letterSpacing: '2px'
              }}>
                {formatTime(currentTime)}
              </div>
            </div>

            {!isRunning && !isPaused ? (
              <Button
                type="primary"
                size="large"
                icon={<PlayCircleOutlined />}
                loading={isStarting}
                onClick={handleStartTimer}
                style={{ 
                  width: '100%',
                  height: 48,
                  borderRadius: 8,
                  backgroundColor: '#1f2937',
                  border: 'none',
                  fontSize: 16,
                  fontWeight: 600
                }}
              >
                Start Timer
              </Button>
            ) : (
              <Space direction="vertical" style={{ width: '100%' }} size="small">
                {isRunning && (
                  <Button
                    size="large"
                    icon={<PauseCircleOutlined />}
                    loading={isPausing}
                    onClick={handlePauseTimer}
                    style={{ 
                      width: '100%',
                      height: 48,
                      borderRadius: 8,
                      backgroundColor: '#f59e0b',
                      border: 'none',
                      color: 'white',
                      fontSize: 16,
                      fontWeight: 600
                    }}
                  >
                    Pause Timer
                  </Button>
                )}
                
                {isPaused && (
                  <Button
                    type="primary"
                    size="large"
                    icon={<PlayCircleOutlined />}
                    loading={isResuming}
                    onClick={handleResumeTimer}
                    style={{ 
                      width: '100%',
                      height: 48,
                      borderRadius: 8,
                      backgroundColor: '#10b981',
                      border: 'none',
                      fontSize: 16,
                      fontWeight: 600
                    }}
                  >
                    Resume Timer
                  </Button>
                )}
                
                <Button
                  danger
                  size="large"
                  icon={<StopOutlined />}
                  loading={isStopping}
                  onClick={handleStopTimer}
                  style={{ 
                    width: '100%',
                    height: 48,
                    borderRadius: 8,
                    fontSize: 16,
                    fontWeight: 600
                  }}
                >
                  Stop Timer
                </Button>
              </Space>
            )}
          </Space>
        )}

        {activeTab === 'analytics' && (
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Title level={4}>Task Performance Analytics</Title>
              {getProductivityScore() > 75 && (
                <Space>
                  <FireOutlined style={{ color: '#ff4d4f' }} />
                  <Text strong style={{ color: '#ff4d4f' }}>On Fire!</Text>
                </Space>
              )}
            </div>
            
            {renderAnalytics()}
            
            <Divider />
            
            <Descriptions title="Detailed Metrics" bordered column={2}>
              <Descriptions.Item label="Average Session Duration">
                {taskTotalTime?.totalSessions ? 
                  `${(taskTotalTime.totalHours / taskTotalTime.totalSessions).toFixed(2)} hours` : 
                  'No data'
                }
              </Descriptions.Item>
              <Descriptions.Item label="Productivity Score">
                <Progress 
                  percent={getProductivityScore()} 
                  size="small" 
                  format={(percent) => `${percent?.toFixed(0)}%`}
                  strokeColor={getProductivityScore() > 75 ? '#52c41a' : '#1890ff'}
                />
              </Descriptions.Item>
              <Descriptions.Item label="Performance Level">
                <Space>
                  <Badge 
                    status={getProductivityScore() > 75 ? 'success' : getProductivityScore() > 50 ? 'processing' : 'warning'} 
                    text={getProductivityScore() > 75 ? 'Excellent' : getProductivityScore() > 50 ? 'Good' : 'Needs Improvement'} 
                  />
                  {getProductivityScore() > 90 && <TrophyOutlined style={{ color: '#faad14' }} />}
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="Daily Target Progress">
                {taskTotalTime?.totalHours ? 
                  `${((taskTotalTime.totalHours / 8) * 100).toFixed(0)}% of 8hr target` : 
                  'No progress yet'
                }
              </Descriptions.Item>
              <Descriptions.Item label="Estimated Completion">
                {taskTotalTime?.totalHours && taskTotalTime.totalHours > 0 ? 
                  dayjs().add(Math.max(8 - taskTotalTime.totalHours, 0), 'hour').format('MMM D, HH:mm') : 
                  'Start tracking to estimate'
                }
              </Descriptions.Item>
              <Descriptions.Item label="Focus Score">
                <Progress 
                  percent={Math.min((taskTotalTime?.totalSessions || 0) * 10, 100)} 
                  size="small"
                  strokeColor="#722ed1"
                />
              </Descriptions.Item>
            </Descriptions>
          </Space>
        )}

        {activeTab === 'history' && (
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Title level={4}>Time Entries</Title>
              <Text type="secondary">
                Total: {taskTotalTime?.totalHours?.toFixed(2) || '0.00'}h
              </Text>
            </div>
            
            {isLoadingSessions ? (
              <Spin />
            ) : taskSessions?.length ? (
              renderSessionHistory()
            ) : (
              <Alert
                message="No time entries available"
                description="Start your first timer session or add manual entries to see your work history here."
                type="info"
                showIcon
                icon={<HistoryOutlined />}
              />
            )}
          </Space>
        )}
      </Card>

      {/* Enhanced Manual Entry Modal */}
      <Modal
        title="Add Manual Time Entry"
        open={isModalVisible}
        onOk={handleModalOk}
        onCancel={() => setIsModalVisible(false)}
        confirmLoading={isCreating}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="startTime"
                label="Start Time"
                rules={[{ required: true, message: 'Please select start time' }]}
              >
                <DatePicker 
                  showTime 
                  style={{ width: '100%' }}
                  placeholder="Select start time"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="endTime"
                label="End Time"
                rules={[{ required: true, message: 'Please select end time' }]}
              >
                <DatePicker 
                  showTime 
                  style={{ width: '100%' }}
                  placeholder="Select end time"
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: true, message: 'Please enter description' }]}
          >
            <Input.TextArea 
              rows={3}
              placeholder="Describe what you worked on..."
            />
          </Form.Item>

          <Form.Item
            name="sessionType"
            label="Activity Type"
            rules={[{ required: true, message: 'Please select activity type' }]}
          >
            <Select placeholder="Select activity type">
              <Option value="WORK">Development Work</Option>
              <Option value="MEETING">Meeting</Option>
              <Option value="RESEARCH">Research</Option>
              <Option value="TESTING">Testing</Option>
              <Option value="DOCUMENTATION">Documentation</Option>
              <Option value="REVIEW">Code Review</Option>
              <Option value="PLANNING">Planning</Option>
            </Select>
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="isBillable"
                label="Billable Hours"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="hourlyRate"
                label="Hourly Rate ($)"
                dependencies={['isBillable']}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="Enter rate"
                  min={0}
                  step={0.01}
                  prefix="$"
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </>
  );
};

export default EnterpriseTimeTracker;
