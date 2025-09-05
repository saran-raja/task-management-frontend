import React from 'react';
import { Card, Typography, Space, Progress } from 'antd';
import { CheckCircleOutlined, ClockCircleOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import styled from 'styled-components';
import ProgressRing from './ProgressRing';

const { Title, Text } = Typography;

const MeterCard = styled(Card)`
  border-radius: 12px;
  box-shadow: 0 4px 12px 0 rgba(0, 0, 0, 0.05);
  border: none;
  transition: transform 0.2s, box-shadow 0.2s;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px 0 rgba(0, 0, 0, 0.08);
  }
`;

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 16px;
  margin-top: 16px;
`;

const MetricItem = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px;
  background: #fafafa;
  border-radius: 8px;
  border: 1px solid #f0f0f0;
`;

const MetricValue = styled.div`
  font-size: 20px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 4px;
`;

const MetricLabel = styled.div`
  font-size: 12px;
  color: #8c8c8c;
  text-align: center;
`;

const RingSection = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 16px;
`;

interface CompletionData {
  total: number;
  completed: number;
  inProgress: number;
  pending: number;
  overdue?: number;
  blocked?: number;
}

interface CompletionMeterProps {
  title: string;
  data: CompletionData;
  type?: 'tasks' | 'projects' | 'goals';
  showRing?: boolean;
  showMetrics?: boolean;
}

const CompletionMeter: React.FC<CompletionMeterProps> = ({
  title,
  data,
  type = 'tasks',
  showRing = true,
  showMetrics = true
}) => {
  const completionPercentage = data.total > 0 ? (data.completed / data.total) * 100 : 0;
  const progressPercentage = data.total > 0 ? ((data.completed + data.inProgress) / data.total) * 100 : 0;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
      case 'inProgress':
        return <ClockCircleOutlined style={{ color: '#1890ff' }} />;
      case 'overdue':
        return <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />;
      default:
        return <ClockCircleOutlined style={{ color: '#8c8c8c' }} />;
    }
  };

  const getTypeLabel = () => {
    switch (type) {
      case 'projects':
        return 'Projects';
      case 'goals':
        return 'Goals';
      default:
        return 'Tasks';
    }
  };

  return (
    <MeterCard
      title={
        <Space>
          {getStatusIcon('completed')}
          <Title level={5} style={{ margin: 0 }}>
            {title}
          </Title>
        </Space>
      }
      bodyStyle={{ padding: '20px' }}
    >
      {showRing && (
        <RingSection>
          <ProgressRing
            percentage={completionPercentage}
            size={120}
            strokeWidth={10}
            color="auto"
            label="Complete"
            tooltip={`${data.completed} of ${data.total} ${type} completed`}
          />
        </RingSection>
      )}

      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <Text strong>Overall Progress</Text>
          <Text type="secondary">{Math.round(progressPercentage)}%</Text>
        </div>
        <Progress
          percent={progressPercentage}
          strokeColor={{
            '0%': '#108ee9',
            '100%': '#87d068',
          }}
          showInfo={false}
          strokeWidth={8}
        />
      </div>

      {showMetrics && (
        <MetricsGrid>
          <MetricItem>
            <MetricValue style={{ color: '#52c41a' }}>
              {data.completed}
            </MetricValue>
            <MetricLabel>Completed</MetricLabel>
          </MetricItem>
          
          <MetricItem>
            <MetricValue style={{ color: '#1890ff' }}>
              {data.inProgress}
            </MetricValue>
            <MetricLabel>In Progress</MetricLabel>
          </MetricItem>
          
          <MetricItem>
            <MetricValue style={{ color: '#8c8c8c' }}>
              {data.pending}
            </MetricValue>
            <MetricLabel>Pending</MetricLabel>
          </MetricItem>
          
          {data.overdue !== undefined && data.overdue > 0 && (
            <MetricItem>
              <MetricValue style={{ color: '#ff4d4f' }}>
                {data.overdue}
              </MetricValue>
              <MetricLabel>Overdue</MetricLabel>
            </MetricItem>
          )}
          
          {data.blocked !== undefined && data.blocked > 0 && (
            <MetricItem>
              <MetricValue style={{ color: '#faad14' }}>
                {data.blocked}
              </MetricValue>
              <MetricLabel>Blocked</MetricLabel>
            </MetricItem>
          )}
        </MetricsGrid>
      )}

      <div style={{ 
        marginTop: 16, 
        padding: '12px', 
        background: '#f6f8fa', 
        borderRadius: '6px',
        textAlign: 'center'
      }}>
        <Text type="secondary" style={{ fontSize: '12px' }}>
          {data.completed} of {data.total} {getTypeLabel().toLowerCase()} completed
        </Text>
      </div>
    </MeterCard>
  );
};

export default CompletionMeter;
