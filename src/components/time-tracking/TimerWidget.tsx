import React, { useState, useEffect } from 'react';
import {
  Card,
  Button,
  Typography,
  Space,
  Statistic,
  Tag,
  Tooltip,
  Modal,
  Form,
  Input,
  Switch,
  InputNumber,
  message,
  Spin,
} from 'antd';
import {
  PlayCircleOutlined,
  PauseCircleOutlined,
  StopOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  EditOutlined,
} from '@ant-design/icons';
import {
  useStartTimerMutation,
  useStopTimerMutation,
  usePauseTimerMutation,
  useResumeTimerMutation,
  useGetCurrentSessionQuery,
  TimeSession,
  TimeSessionRequest,
} from '../../services/timeTrackingService';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';

dayjs.extend(duration);

const { Title, Text } = Typography;

interface TimerWidgetProps {
  taskId?: string;
  taskTitle?: string;
  compact?: boolean;
  onSessionChange?: (session: TimeSession | null) => void;
}

const TimerWidget: React.FC<TimerWidgetProps> = ({
  taskId,
  taskTitle,
  compact = false,
  onSessionChange,
}) => {
  const [currentTime, setCurrentTime] = useState(dayjs());
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [form] = Form.useForm();

  const { data: currentSession, isLoading, refetch } = useGetCurrentSessionQuery();
  const [startTimer, { isLoading: isStarting }] = useStartTimerMutation();
  const [stopTimer, { isLoading: isStopping }] = useStopTimerMutation();
  const [pauseTimer, { isLoading: isPausing }] = usePauseTimerMutation();
  const [resumeTimer, { isLoading: isResuming }] = useResumeTimerMutation();

  // Update current time every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(dayjs());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Notify parent of session changes
  useEffect(() => {
    onSessionChange?.(currentSession || null);
  }, [currentSession, onSessionChange]);

  const formatDuration = (startTime: string, endTime?: string) => {
    const start = dayjs(startTime);
    const end = endTime ? dayjs(endTime) : currentTime;
    const diff = end.diff(start);
    const dur = dayjs.duration(diff);
    
    const hours = Math.floor(dur.asHours());
    const minutes = dur.minutes();
    const seconds = dur.seconds();
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleStartTimer = async () => {
    if (!taskId) {
      setShowSessionModal(true);
      return;
    }

    try {
      await startTimer({ taskId }).unwrap();
      message.success('Timer started');
      refetch();
    } catch (error: any) {
      message.error(error?.data?.message || 'Failed to start timer');
    }
  };

  const handleStopTimer = async () => {
    try {
      await stopTimer().unwrap();
      message.success('Timer stopped');
      refetch();
    } catch (error: any) {
      message.error(error?.data?.message || 'Failed to stop timer');
    }
  };

  const handlePauseTimer = async () => {
    try {
      await pauseTimer().unwrap();
      message.success('Timer paused');
      refetch();
    } catch (error: any) {
      message.error(error?.data?.message || 'Failed to pause timer');
    }
  };

  const handleResumeTimer = async () => {
    try {
      await resumeTimer().unwrap();
      message.success('Timer resumed');
      refetch();
    } catch (error: any) {
      message.error(error?.data?.message || 'Failed to resume timer');
    }
  };

  const handleSessionModalOk = async () => {
    try {
      const values = await form.validateFields();
      const request: TimeSessionRequest = {
        taskId: values.taskId,
        description: values.description,
        isBillable: values.isBillable,
        hourlyRate: values.hourlyRate,
      };

      await startTimer({ taskId: values.taskId, request }).unwrap();
      message.success('Timer started');
      setShowSessionModal(false);
      form.resetFields();
      refetch();
    } catch (error: any) {
      message.error(error?.data?.message || 'Failed to start timer');
    }
  };

  const session = currentSession;
  const isActive = session?.isActive;
  const isPaused = session?.status === 'PAUSED';

  if (isLoading) {
    return (
      <Card size="small">
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <Spin />
        </div>
      </Card>
    );
  }

  if (compact) {
    return (
      <Space>
        {isActive && (
          <Tag color="green" icon={<ClockCircleOutlined />}>
            {formatDuration(session.startTime)}
          </Tag>
        )}
        {!isActive ? (
          <Button
            type="primary"
            icon={<PlayCircleOutlined />}
            onClick={handleStartTimer}
            loading={isStarting}
            size="small"
          >
            Start
          </Button>
        ) : (
          <Space>
            {isPaused ? (
              <Button
                icon={<PlayCircleOutlined />}
                onClick={handleResumeTimer}
                loading={isResuming}
                size="small"
              >
                Resume
              </Button>
            ) : (
              <Button
                icon={<PauseCircleOutlined />}
                onClick={handlePauseTimer}
                loading={isPausing}
                size="small"
              >
                Pause
              </Button>
            )}
            <Button
              icon={<StopOutlined />}
              onClick={handleStopTimer}
              loading={isStopping}
              size="small"
              danger
            >
              Stop
            </Button>
          </Space>
        )}
      </Space>
    );
  }

  return (
    <>
      <Card
        title={
          <Space>
            <ClockCircleOutlined />
            <span>Time Tracker</span>
          </Space>
        }
        extra={
          session?.isBillable && (
            <Tag color="gold" icon={<DollarOutlined />}>
              Billable
            </Tag>
          )
        }
      >
        {isActive ? (
          <div>
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <Statistic
                title={
                  <Space>
                    <Text>{session.taskTitle}</Text>
                    {isPaused && <Tag color="orange">Paused</Tag>}
                  </Space>
                }
                value={formatDuration(session.startTime)}
                valueStyle={{ 
                  fontSize: '2em', 
                  fontFamily: 'monospace',
                  color: isPaused ? '#faad14' : '#52c41a'
                }}
              />
            </div>

            {session.description && (
              <div style={{ marginBottom: 16 }}>
                <Text type="secondary">{session.description}</Text>
              </div>
            )}

            <div style={{ textAlign: 'center' }}>
              <Space>
                {isPaused ? (
                  <Button
                    type="primary"
                    icon={<PlayCircleOutlined />}
                    onClick={handleResumeTimer}
                    loading={isResuming}
                  >
                    Resume
                  </Button>
                ) : (
                  <Button
                    icon={<PauseCircleOutlined />}
                    onClick={handlePauseTimer}
                    loading={isPausing}
                  >
                    Pause
                  </Button>
                )}
                <Button
                  danger
                  icon={<StopOutlined />}
                  onClick={handleStopTimer}
                  loading={isStopping}
                >
                  Stop
                </Button>
              </Space>
            </div>

            {session.isBillable && session.hourlyRate && (
              <div style={{ marginTop: 16, textAlign: 'center' }}>
                <Text type="secondary">
                  Billable Rate: ${session.hourlyRate}/hr
                </Text>
              </div>
            )}
          </div>
        ) : (
          <div style={{ textAlign: 'center' }}>
            <div style={{ marginBottom: 16 }}>
              <ClockCircleOutlined style={{ fontSize: '3em', color: '#d9d9d9' }} />
            </div>
            <Title level={4} type="secondary">
              No active timer
            </Title>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Button
                type="primary"
                size="large"
                icon={<PlayCircleOutlined />}
                onClick={handleStartTimer}
                loading={isStarting}
                style={{ width: '100%' }}
              >
                Start Timer
              </Button>
              <Button
                size="large"
                onClick={() => setShowSessionModal(true)}
                style={{ width: '100%' }}
              >
                Start with Task
              </Button>
            </Space>
          </div>
        )}
      </Card>

      <Modal
        title="Start Timer"
        open={showSessionModal}
        onOk={handleSessionModalOk}
        onCancel={() => setShowSessionModal(false)}
        okText="Start Timer"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="taskId"
            label="Task ID"
            rules={[{ required: true, message: 'Please enter task ID' }]}
          >
            <Input placeholder="Enter task ID" />
          </Form.Item>

          <Form.Item name="description" label="Description">
            <Input.TextArea placeholder="Optional description" rows={3} />
          </Form.Item>

          <Form.Item name="isBillable" label="Billable" valuePropName="checked">
            <Switch />
          </Form.Item>

          <Form.Item
            name="hourlyRate"
            label="Hourly Rate"
            dependencies={['isBillable']}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="Enter hourly rate"
              prefix="$"
              min={0}
              step={0.01}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default TimerWidget;
