import React from 'react';
import { Card, Typography, Tooltip, Space, Tag } from 'antd';
import { UserOutlined, FireOutlined, ThunderboltOutlined } from '@ant-design/icons';
import styled from 'styled-components';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const HeatmapCard = styled(Card)`
  border-radius: 12px;
  box-shadow: 0 4px 12px 0 rgba(0, 0, 0, 0.05);
  border: none;
  transition: transform 0.2s, box-shadow 0.2s;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px 0 rgba(0, 0, 0, 0.08);
  }
`;

const HeatmapGrid = styled.div`
  display: grid;
  grid-template-columns: 120px repeat(7, 1fr);
  gap: 4px;
  margin-top: 16px;
`;

const DayHeader = styled.div`
  text-align: center;
  font-size: 11px;
  font-weight: 500;
  color: #8c8c8c;
  padding: 8px 4px;
`;

const MemberRow = styled.div`
  display: contents;
`;

const MemberName = styled.div`
  display: flex;
  align-items: center;
  padding: 8px;
  font-size: 12px;
  font-weight: 500;
  color: #2c3e50;
  background: #fafafa;
  border-radius: 4px;
  gap: 6px;
`;

const WorkloadCell = styled.div<{ intensity: number; isWeekend?: boolean }>`
  height: 32px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid transparent;
  
  background-color: ${props => {
    if (props.isWeekend) return '#f8f8f8';
    if (props.intensity === 0) return '#ebedf0';
    if (props.intensity <= 2) return '#c6e48b';
    if (props.intensity <= 4) return '#7bc96f';
    if (props.intensity <= 6) return '#239a3b';
    return '#196127';
  }};
  
  color: ${props => props.intensity > 2 ? '#fff' : '#2c3e50'};
  
  &:hover {
    border-color: #1890ff;
    transform: scale(1.1);
    z-index: 10;
    position: relative;
  }
`;

const LegendContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
`;

const LegendScale = styled.div`
  display: flex;
  align-items: center;
  gap: 2px;
`;

const LegendCell = styled.div<{ intensity: number }>`
  width: 12px;
  height: 12px;
  border-radius: 2px;
  background-color: ${props => {
    if (props.intensity === 0) return '#ebedf0';
    if (props.intensity === 1) return '#c6e48b';
    if (props.intensity === 2) return '#7bc96f';
    if (props.intensity === 3) return '#239a3b';
    return '#196127';
  }};
`;

const StatsContainer = styled.div`
  display: flex;
  gap: 16px;
  align-items: center;
`;

interface TeamMember {
  id: string;
  name: string;
  avatarUrl?: string;
  workload: number[]; // 7 days of workload data (0-8+ tasks per day)
}

interface WorkloadStats {
  totalTasks: number;
  averageDaily: number;
  peakDay: number;
  overloadedDays: number;
}

interface TeamWorkloadHeatmapProps {
  teamMembers: TeamMember[];
  title?: string;
  showStats?: boolean;
}

const TeamWorkloadHeatmap: React.FC<TeamWorkloadHeatmapProps> = ({
  teamMembers,
  title = "Team Workload Distribution",
  showStats = true
}) => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  const calculateStats = (): WorkloadStats => {
    const allWorkloads = teamMembers.flatMap(member => member.workload);
    const totalTasks = allWorkloads.reduce((sum, tasks) => sum + tasks, 0);
    const averageDaily = totalTasks / allWorkloads.length;
    const peakDay = Math.max(...allWorkloads);
    const overloadedDays = allWorkloads.filter(tasks => tasks > 6).length;
    
    return { totalTasks, averageDaily, peakDay, overloadedDays };
  };

  const getIntensityLevel = (taskCount: number): number => {
    if (taskCount === 0) return 0;
    if (taskCount <= 2) return 1;
    if (taskCount <= 4) return 2;
    if (taskCount <= 6) return 3;
    return 4;
  };

  const getWorkloadTooltip = (memberName: string, day: string, taskCount: number) => {
    const intensity = taskCount > 6 ? 'High' : taskCount > 4 ? 'Medium' : taskCount > 2 ? 'Low' : 'Minimal';
    return `${memberName} - ${day}: ${taskCount} tasks (${intensity} workload)`;
  };

  const getWorkloadIcon = (taskCount: number) => {
    if (taskCount > 6) return <FireOutlined style={{ fontSize: '8px' }} />;
    if (taskCount > 4) return <ThunderboltOutlined style={{ fontSize: '8px' }} />;
    return null;
  };

  const stats = calculateStats();

  return (
    <HeatmapCard
      title={
        <Space>
          <UserOutlined />
          <Title level={5} style={{ margin: 0 }}>
            {title}
          </Title>
        </Space>
      }
      bodyStyle={{ padding: '20px' }}
    >
      <HeatmapGrid>
        {/* Header row */}
        <div></div>
        {days.map((day, index) => (
          <DayHeader key={day}>
            {day}
            {index >= 5 && <div style={{ fontSize: '9px', color: '#bbb' }}>Weekend</div>}
          </DayHeader>
        ))}
        
        {/* Member rows */}
        {teamMembers.map(member => (
          <MemberRow key={member.id}>
            <MemberName>
              <UserOutlined style={{ fontSize: '10px' }} />
              {member.name.split(' ')[0]}
            </MemberName>
            {member.workload.map((taskCount, dayIndex) => (
              <Tooltip
                key={`${member.id}-${dayIndex}`}
                title={getWorkloadTooltip(member.name, days[dayIndex], taskCount)}
              >
                <WorkloadCell
                  intensity={getIntensityLevel(taskCount)}
                  isWeekend={dayIndex >= 5}
                >
                  {taskCount > 0 && (
                    <Space size={2}>
                      {taskCount}
                      {getWorkloadIcon(taskCount)}
                    </Space>
                  )}
                </WorkloadCell>
              </Tooltip>
            ))}
          </MemberRow>
        ))}
      </HeatmapGrid>

      <LegendContainer>
        <div>
          <Text type="secondary" style={{ fontSize: '11px', marginRight: 8 }}>
            Less
          </Text>
          <LegendScale>
            {[0, 1, 2, 3, 4].map(intensity => (
              <LegendCell key={intensity} intensity={intensity} />
            ))}
          </LegendScale>
          <Text type="secondary" style={{ fontSize: '11px', marginLeft: 8 }}>
            More
          </Text>
        </div>

        {showStats && (
          <StatsContainer>
            <Tooltip title="Total tasks across all team members this week">
              <Tag color="blue">{stats.totalTasks} Total Tasks</Tag>
            </Tooltip>
            <Tooltip title="Average tasks per person per day">
              <Tag color="green">{stats.averageDaily.toFixed(1)} Avg/Day</Tag>
            </Tooltip>
            <Tooltip title="Highest single-day task count">
              <Tag color="orange">{stats.peakDay} Peak</Tag>
            </Tooltip>
            {stats.overloadedDays > 0 && (
              <Tooltip title="Days with high workload (6+ tasks)">
                <Tag color="red" icon={<FireOutlined />}>
                  {stats.overloadedDays} Overloaded
                </Tag>
              </Tooltip>
            )}
          </StatsContainer>
        )}
      </LegendContainer>
    </HeatmapCard>
  );
};

export default TeamWorkloadHeatmap;
