import React from 'react';
import { Card, Statistic, Row, Col, Space } from 'antd';
import { ClockCircleOutlined, UserOutlined, ProjectOutlined, TeamOutlined } from '@ant-design/icons';

interface TimeTrackingSummaryProps {
  totalHours: number;
  averageHoursPerUser: number;
  totalUsers: number;
  totalProjects: number;
}

const TimeTrackingSummary: React.FC<TimeTrackingSummaryProps> = ({ totalHours, averageHoursPerUser, totalUsers, totalProjects }) => {
  return (
    <Card 
      title="Time Tracking Summary"
      style={{ height: '100%', borderRadius: '8px' }}
      bodyStyle={{ padding: '20px' }}
    >
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Row gutter={[16, 24]}>
          <Col span={24}>
            <div style={{ textAlign: 'center', padding: '8px 0' }}>
              <div style={{ 
                color: '#666', 
                fontSize: '14px',
                marginBottom: '8px',
                textAlign: 'center'
              }}>
                Total Hours Logged
              </div>
              <Statistic
                value={totalHours}
                precision={1}
                suffix="hrs"
                prefix={<ClockCircleOutlined style={{ color: '#1890ff', fontSize: '18px' }} />}
                valueStyle={{ 
                  color: '#1890ff', 
                  fontSize: '24px', 
                  fontWeight: 'bold' 
                }}
              />
            </div>
          </Col>
        </Row>
        
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={8}>
            <div style={{ textAlign: 'center', padding: '8px 0' }}>
              <div style={{ 
                color: '#666', 
                fontSize: '12px',
                marginBottom: '8px',
                textAlign: 'center'
              }}>
                Avg/User
              </div>
              <Statistic
                value={averageHoursPerUser}
                precision={1}
                suffix="hrs"
                prefix={<UserOutlined style={{ color: '#52c41a', fontSize: '16px' }} />}
                valueStyle={{ 
                  color: '#52c41a', 
                  fontSize: '18px', 
                  fontWeight: '600' 
                }}
              />
            </div>
          </Col>
          <Col xs={24} sm={8}>
            <div style={{ textAlign: 'center', padding: '8px 0' }}>
              <div style={{ 
                color: '#666', 
                fontSize: '12px',
                marginBottom: '8px',
                textAlign: 'center'
              }}>
                Team Members
              </div>
              <Statistic
                value={totalUsers}
                prefix={<TeamOutlined style={{ color: '#fa8c16', fontSize: '16px' }} />}
                valueStyle={{ 
                  color: '#fa8c16', 
                  fontSize: '18px', 
                  fontWeight: '600' 
                }}
              />
            </div>
          </Col>
          <Col xs={24} sm={8}>
            <div style={{ textAlign: 'center', padding: '8px 0' }}>
              <div style={{ 
                color: '#666', 
                fontSize: '12px',
                marginBottom: '8px',
                textAlign: 'center'
              }}>
                Projects
              </div>
              <Statistic
                value={totalProjects}
                prefix={<ProjectOutlined style={{ color: '#722ed1', fontSize: '16px' }} />}
                valueStyle={{ 
                  color: '#722ed1', 
                  fontSize: '18px', 
                  fontWeight: '600' 
                }}
              />
            </div>
          </Col>
        </Row>
      </Space>
    </Card>
  );
};

export default TimeTrackingSummary;
