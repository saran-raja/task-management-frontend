import React from 'react';
import { Card, Typography, Tooltip, Space, Avatar } from 'antd';
import { CalendarOutlined, UserOutlined } from '@ant-design/icons';
import styled from 'styled-components';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const CalendarCard = styled(Card)`
  border-radius: 12px;
  box-shadow: 0 4px 12px 0 rgba(0, 0, 0, 0.05);
  border: none;
  transition: transform 0.2s, box-shadow 0.2s;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px 0 rgba(0, 0, 0, 0.08);
  }
`;

const CalendarGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
  margin-top: 16px;
`;

const MonthHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
`;

const WeekdayHeader = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
  margin-bottom: 4px;
`;

const WeekdayLabel = styled.div`
  text-align: center;
  font-size: 11px;
  font-weight: 500;
  color: #8c8c8c;
  padding: 4px;
`;

const DayCell = styled.div<{ 
  intensity: number; 
  isToday?: boolean; 
  isWeekend?: boolean;
  isEmpty?: boolean;
}>`
  aspect-ratio: 1;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 2px solid transparent;
  position: relative;
  
  ${props => {
    if (props.isEmpty) return 'background-color: transparent;';
    if (props.isWeekend && props.intensity === 0) return 'background-color: #f8f8f8;';
    if (props.intensity === 0) return 'background-color: #ebedf0;';
    if (props.intensity <= 2) return 'background-color: #c6e48b;';
    if (props.intensity <= 4) return 'background-color: #7bc96f;';
    if (props.intensity <= 6) return 'background-color: #239a3b;';
    return 'background-color: #196127;';
  }}
  
  color: ${props => props.intensity > 2 ? '#fff' : '#2c3e50'};
  
  ${props => props.isToday && `
    border-color: #1890ff;
    box-shadow: 0 0 0 1px #1890ff;
  `}
  
  &:hover {
    transform: scale(1.1);
    z-index: 10;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  }
`;

const LegendContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
  gap: 8px;
`;

const LegendScale = styled.div`
  display: flex;
  align-items: center;
  gap: 2px;
`;

const LegendCell = styled.div<{ intensity: number }>`
  width: 10px;
  height: 10px;
  border-radius: 2px;
  background-color: ${props => {
    if (props.intensity === 0) return '#ebedf0';
    if (props.intensity === 1) return '#c6e48b';
    if (props.intensity === 2) return '#7bc96f';
    if (props.intensity === 3) return '#239a3b';
    return '#196127';
  }};
`;

interface DayData {
  date: string;
  taskCount: number;
  members: Array<{
    id: string;
    name: string;
    taskCount: number;
    avatarUrl?: string;
  }>;
}

interface WorkloadCalendarHeatmapProps {
  data: DayData[];
  title?: string;
  month?: string;
}

const WorkloadCalendarHeatmap: React.FC<WorkloadCalendarHeatmapProps> = ({
  data,
  title = "Team Workload Calendar",
  month
}) => {
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const today = dayjs().format('YYYY-MM-DD');
  const currentMonth = month || dayjs().format('MMMM YYYY');
  
  // Generate calendar grid for the month
  const generateCalendarDays = () => {
    const startOfMonth = dayjs(month || dayjs()).startOf('month');
    const endOfMonth = dayjs(month || dayjs()).endOf('month');
    const startOfCalendar = startOfMonth.startOf('week');
    const endOfCalendar = endOfMonth.endOf('week');
    
    const days = [];
    let current = startOfCalendar;
    
    while (current.isBefore(endOfCalendar) || current.isSame(endOfCalendar)) {
      const dateStr = current.format('YYYY-MM-DD');
      const dayData = data.find(d => d.date === dateStr);
      const isCurrentMonth = current.isSame(startOfMonth, 'month');
      
      days.push({
        date: dateStr,
        day: current.date(),
        taskCount: dayData?.taskCount || 0,
        members: dayData?.members || [],
        isToday: dateStr === today,
        isWeekend: current.day() === 0 || current.day() === 6,
        isCurrentMonth
      });
      
      current = current.add(1, 'day');
    }
    
    return days;
  };

  const getIntensityLevel = (taskCount: number): number => {
    if (taskCount === 0) return 0;
    if (taskCount <= 3) return 1;
    if (taskCount <= 6) return 2;
    if (taskCount <= 10) return 3;
    return 4;
  };

  const getDayTooltip = (day: any) => {
    if (!day.isCurrentMonth) return null;
    
    const memberList = day.members.length > 0 
      ? day.members.map((m: any) => `${m.name}: ${m.taskCount} tasks`).join('\n')
      : 'No tasks assigned';
    
    return (
      <div>
        <div style={{ fontWeight: 600, marginBottom: 4 }}>
          {dayjs(day.date).format('MMM D, YYYY')}
        </div>
        <div style={{ marginBottom: 4 }}>
          Total Tasks: {day.taskCount}
        </div>
        <div style={{ fontSize: '11px' }}>
          {memberList}
        </div>
      </div>
    );
  };

  const calendarDays = generateCalendarDays();
  const maxTasks = Math.max(...data.map(d => d.taskCount), 1);

  return (
    <CalendarCard
      title={
        <Space>
          <CalendarOutlined />
          <Title level={5} style={{ margin: 0 }}>
            {title}
          </Title>
        </Space>
      }
      bodyStyle={{ padding: '20px' }}
    >
      <MonthHeader>
        <Title level={4} style={{ margin: 0, color: '#2c3e50' }}>
          {currentMonth}
        </Title>
        <Text type="secondary" style={{ fontSize: '12px' }}>
          Max: {maxTasks} tasks/day
        </Text>
      </MonthHeader>

      <WeekdayHeader>
        {weekdays.map(day => (
          <WeekdayLabel key={day}>{day}</WeekdayLabel>
        ))}
      </WeekdayHeader>

      <CalendarGrid>
        {calendarDays.map((day, index) => (
          <Tooltip
            key={index}
            title={getDayTooltip(day)}
            placement="top"
          >
            <DayCell
              intensity={getIntensityLevel(day.taskCount)}
              isToday={day.isToday}
              isWeekend={day.isWeekend}
              isEmpty={!day.isCurrentMonth}
            >
              {day.isCurrentMonth && day.day}
            </DayCell>
          </Tooltip>
        ))}
      </CalendarGrid>

      <LegendContainer>
        <Text type="secondary" style={{ fontSize: '11px' }}>
          Less
        </Text>
        <LegendScale>
          {[0, 1, 2, 3, 4].map(intensity => (
            <LegendCell key={intensity} intensity={intensity} />
          ))}
        </LegendScale>
        <Text type="secondary" style={{ fontSize: '11px' }}>
          More
        </Text>
      </LegendContainer>
    </CalendarCard>
  );
};

export default WorkloadCalendarHeatmap;
