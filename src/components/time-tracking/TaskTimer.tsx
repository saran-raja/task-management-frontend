import React, { useState, useEffect } from 'react';
import { Button, Card, Typography, Space, Modal, Form, Input, InputNumber, DatePicker, Switch, message } from 'antd';
import { PlayCircleOutlined, PauseCircleOutlined, StopOutlined, ClockCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { 
  useStartTaskTimerMutation,
  useStopTaskTimerMutation,
  usePauseTaskTimerMutation,
  useResumeTaskTimerMutation,
  useGetCurrentTaskTimerQuery,
  useGetTaskTotalTimeQuery,
  useAddManualTimeEntryMutation
} from '../../services/timeTrackingService';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

interface TaskTimerProps {
  taskId: string;
  taskTitle: string;
  compact?: boolean;
}

const TaskTimer: React.FC<TaskTimerProps> = ({ taskId, taskTitle, compact = false }) => {
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isManualEntryModalVisible, setIsManualEntryModalVisible] = useState(false);
  const [form] = Form.useForm();

  // API hooks
  const [startTimer] = useStartTaskTimerMutation();
  const [stopTimer] = useStopTaskTimerMutation();
  const [pauseTimer] = usePauseTaskTimerMutation();
  const [resumeTimer] = useResumeTaskTimerMutation();
  const [addManualEntry] = useAddManualTimeEntryMutation();

  const { data: currentTimer, refetch: refetchCurrentTimer } = useGetCurrentTaskTimerQuery(taskId);
  const { data: totalTime, refetch: refetchTotalTime } = useGetTaskTotalTimeQuery(taskId);

  // Update elapsed time for active timers
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (currentTimer && currentTimer.status === 'ACTIVE') {
      interval = setInterval(() => {
        const startTime = new Date(currentTimer.startTime).getTime();
        const now = new Date().getTime();
        const elapsed = Math.floor((now - startTime) / 1000);
        setElapsedTime(elapsed);
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [currentTimer]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartTimer = async () => {
    try {
      await startTimer(taskId).unwrap();
      message.success('Timer started');
      refetchCurrentTimer();
    } catch (error) {
      message.error('Failed to start timer');
    }
  };

  const handleStopTimer = async () => {
    try {
      await stopTimer(taskId).unwrap();
      message.success('Timer stopped');
      refetchCurrentTimer();
      refetchTotalTime();
      setElapsedTime(0);
    } catch (error) {
      message.error('Failed to stop timer');
    }
  };

  const handlePauseTimer = async () => {
    try {
      await pauseTimer(taskId).unwrap();
      message.success('Timer paused');
      refetchCurrentTimer();
    } catch (error) {
      message.error('Failed to pause timer');
    }
  };

  const handleResumeTimer = async () => {
    try {
      await resumeTimer(taskId).unwrap();
      message.success('Timer resumed');
      refetchCurrentTimer();
    } catch (error) {
      message.error('Failed to resume timer');
    }
  };

  const handleManualEntry = async (values: any) => {
    try {
      await addManualEntry({
        taskId,
        hours: values.hours,
        description: values.description,
        date: values.date?.toISOString(),
        billable: values.billable,
        hourlyRate: values.hourlyRate,
      }).unwrap();
      message.success('Time entry added');
      setIsManualEntryModalVisible(false);
      form.resetFields();
      refetchTotalTime();
    } catch (error) {
      message.error('Failed to add time entry');
    }
  };

  const isActive = currentTimer?.status === 'ACTIVE';
  const isPaused = currentTimer?.status === 'PAUSED';

  if (compact) {
    return (
      <Space>
        <ClockCircleOutlined />
        <Text>{formatTime(elapsedTime)}</Text>
        {!currentTimer ? (
          <Button size="small" icon={<PlayCircleOutlined />} onClick={handleStartTimer}>
            Start
          </Button>
        ) : isActive ? (
          <Space>
            <Button size="small" icon={<PauseCircleOutlined />} onClick={handlePauseTimer}>
              Pause
            </Button>
            <Button size="small" icon={<StopOutlined />} onClick={handleStopTimer}>
              Stop
            </Button>
          </Space>
        ) : isPaused ? (
          <Space>
            <Button size="small" icon={<PlayCircleOutlined />} onClick={handleResumeTimer}>
              Resume
            </Button>
            <Button size="small" icon={<StopOutlined />} onClick={handleStopTimer}>
              Stop
            </Button>
          </Space>
        ) : null}
      </Space>
    );
  }

  return (
    <Card 
      title={
        <Space>
          <ClockCircleOutlined />
          <span>Time Tracking</span>
        </Space>
      }
      extra={
        <Button 
          icon={<PlusOutlined />} 
          onClick={() => setIsManualEntryModalVisible(true)}
          size="small"
        >
          Manual Entry
        </Button>
      }
    >
      <Space direction="vertical" style={{ width: '100%' }}>
        <div style={{ textAlign: 'center' }}>
          <Title level={2} style={{ margin: 0, fontFamily: 'monospace' }}>
            {formatTime(elapsedTime)}
          </Title>
          <Text type="secondary">
            {isActive ? 'Running' : isPaused ? 'Paused' : 'Stopped'}
          </Text>
        </div>

        <Space style={{ width: '100%', justifyContent: 'center' }}>
          {!currentTimer ? (
            <Button 
              type="primary" 
              icon={<PlayCircleOutlined />} 
              onClick={handleStartTimer}
              size="large"
            >
              Start Timer
            </Button>
          ) : isActive ? (
            <>
              <Button 
                icon={<PauseCircleOutlined />} 
                onClick={handlePauseTimer}
                size="large"
              >
                Pause
              </Button>
              <Button 
                danger
                icon={<StopOutlined />} 
                onClick={handleStopTimer}
                size="large"
              >
                Stop
              </Button>
            </>
          ) : isPaused ? (
            <>
              <Button 
                type="primary"
                icon={<PlayCircleOutlined />} 
                onClick={handleResumeTimer}
                size="large"
              >
                Resume
              </Button>
              <Button 
                danger
                icon={<StopOutlined />} 
                onClick={handleStopTimer}
                size="large"
              >
                Stop
              </Button>
            </>
          ) : null}
        </Space>

        {totalTime && (
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <Text strong>Total Time: {totalTime.totalHours.toFixed(2)} hours</Text>
            <br />
            <Text type="secondary">Sessions: {totalTime.totalSessions}</Text>
          </div>
        )}
      </Space>

      <Modal
        title="Add Manual Time Entry"
        open={isManualEntryModalVisible}
        onCancel={() => setIsManualEntryModalVisible(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleManualEntry}
          initialValues={{
            date: dayjs(),
            billable: false,
          }}
        >
          <Form.Item
            name="hours"
            label="Hours"
            rules={[{ required: true, message: 'Please enter hours worked' }]}
          >
            <InputNumber
              min={0}
              max={24}
              step={0.25}
              placeholder="e.g., 2.5"
              style={{ width: '100%' }}
            />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
          >
            <Input.TextArea
              rows={3}
              placeholder="What did you work on?"
            />
          </Form.Item>

          <Form.Item
            name="date"
            label="Date"
            rules={[{ required: true, message: 'Please select a date' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="billable"
            label="Billable"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>

          <Form.Item
            name="hourlyRate"
            label="Hourly Rate (optional)"
          >
            <InputNumber
              min={0}
              step={0.01}
              placeholder="e.g., 75.00"
              style={{ width: '100%' }}
              prefix="$"
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                Add Entry
              </Button>
              <Button onClick={() => setIsManualEntryModalVisible(false)}>
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default TaskTimer;
