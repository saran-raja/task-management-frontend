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
} from 'antd';
import {
  PlayCircleOutlined,
  PauseCircleOutlined,
  StopOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  EditOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import {
  useStartTaskTimerMutation,
  useStopTaskTimerMutation,
  useGetCurrentTaskTimerQuery,
  useCreateTimeSessionMutation,
  TimeSession,
  TimeSessionRequest,
} from '../../services/timeTrackingService';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';

dayjs.extend(duration);

const { Title, Text } = Typography;
const { Option } = Select;

interface TimeTrackerProps {
  taskId: string;
  taskTitle?: string;
  showManualEntry?: boolean;
}

const TimeTracker: React.FC<TimeTrackerProps> = ({ 
  taskId, 
  taskTitle,
  showManualEntry = true 
}) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [form] = Form.useForm();

  const { data: runningTimerData, isLoading: isLoadingTimer } = useGetCurrentTaskTimerQuery(taskId);
  const [startTimer, { isLoading: isStarting }] = useStartTaskTimerMutation();
  const [stopTimer, { isLoading: isStopping }] = useStopTaskTimerMutation();
  const [createTimeSession, { isLoading: isCreating }] = useCreateTimeSessionMutation();

  const runningTimer = runningTimerData;
  const isRunning = runningTimer?.status === 'ACTIVE' && runningTimer?.taskId === taskId;

  // Update current time every second when timer is running
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRunning && runningTimer) {
      interval = setInterval(() => {
        const startTime = dayjs(runningTimer.startTime);
        const now = dayjs();
        const diff = now.diff(startTime, 'second');
        setCurrentTime(diff);
      }, 1000);
    } else {
      setCurrentTime(0);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, runningTimer]);

  const handleStartTimer = async () => {
    try {
      const result = await startTimer(taskId).unwrap();
      message.success('Timer started successfully');
    } catch (error: any) {
      console.error('Timer start error:', error);
      if (error?.status === 409) {
        message.warning('A timer is already running. Please stop the current timer first.');
      } else {
        message.error(error?.data?.message || 'Failed to start timer');
      }
    }
  };

  const handleStopTimer = async () => {
    try {
      const result = await stopTimer(taskId).unwrap();
      message.success('Timer stopped successfully');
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
    if (runningTimer?.status === 'PAUSED') return '#faad14';
    return '#d9d9d9';
  };

  if (isLoadingTimer) {
    return (
      <Card title="Time Tracker" loading>
        <Spin />
      </Card>
    );
  }

  return (
    <>
      <Card 
        title={
          <Space>
            <ClockCircleOutlined />
            <span>Time Tracker</span>
            {taskTitle && <Text type="secondary">- {taskTitle}</Text>}
          </Space>
        }
        extra={
          showManualEntry && (
            <Button 
              type="text" 
              icon={<PlusOutlined />} 
              onClick={handleManualEntry}
            >
              Manual Entry
            </Button>
          )
        }
      >
        <Space direction="vertical" style={{ width: '100%' }} size="large">
          {/* Current Timer Display */}
          <div style={{ textAlign: 'center' }}>
            <Statistic
              title="Current Session"
              value={formatTime(currentTime)}
              valueStyle={{ 
                color: getTimerColor(),
                fontSize: '2.5em',
                fontFamily: 'monospace'
              }}
              prefix={<ClockCircleOutlined />}
            />
            
            {runningTimer && (
              <Space direction="vertical" size="small" style={{ marginTop: 16 }}>
                <Text type="secondary">
                  Started: {dayjs(runningTimer.startTime).format('HH:mm:ss')}
                </Text>
                {runningTimer.description && (
                  <Text italic>"{runningTimer.description}"</Text>
                )}
              </Space>
            )}
          </div>

          {/* Timer Controls */}
          <div style={{ textAlign: 'center' }}>
            <Space size="middle">
              {!isRunning && !runningTimer ? (
                <Button
                  type="primary"
                  size="large"
                  icon={<PlayCircleOutlined />}
                  loading={isStarting}
                  onClick={handleStartTimer}
                >
                  Start Timer
                </Button>
              ) : (
                <Button
                  danger
                  size="large"
                  icon={<StopOutlined />}
                  loading={isStopping}
                  onClick={handleStopTimer}
                >
                  Stop Timer
                </Button>
              )}
            </Space>
          </div>

          {/* Session Status */}
          {runningTimer && (
            <div style={{ textAlign: 'center' }}>
              <Tag 
                color={
                  runningTimer.status === 'ACTIVE' ? 'success' : 
                  runningTimer.status === 'PAUSED' ? 'warning' : 'default'
                }
                icon={
                  runningTimer.status === 'ACTIVE' ? <PlayCircleOutlined /> :
                  runningTimer.status === 'PAUSED' ? <PauseCircleOutlined /> : <StopOutlined />
                }
              >
                {runningTimer.status}
              </Tag>
            </div>
          )}
        </Space>
      </Card>

      {/* Manual Entry Modal */}
      <Modal
        title="Add Manual Time Entry"
        open={isModalVisible}
        onOk={handleModalOk}
        onCancel={() => setIsModalVisible(false)}
        confirmLoading={isCreating}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: true, message: 'Please enter description' }]}
          >
            <Input.TextArea rows={3} />
          </Form.Item>

          <Form.Item
            name="startTime"
            label="Start Time"
          >
            <Input type="datetime-local" />
          </Form.Item>

          <Form.Item
            name="endTime"
            label="End Time"
          >
            <Input type="datetime-local" />
          </Form.Item>

          <Form.Item
            name="isBillable"
            label="Billable"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>

          <Form.Item
            name="hourlyRate"
            label="Hourly Rate"
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="Enter hourly rate"
              min={0}
              step={0.01}
              prefix="$"
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default TimeTracker;
