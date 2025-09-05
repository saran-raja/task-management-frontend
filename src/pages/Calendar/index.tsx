import React, { useState, useMemo } from 'react';
import { Calendar, Badge, Modal, Button, List, Spin } from 'antd';
import { PlusOutlined, CalendarOutlined, CheckCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import styled from 'styled-components';
import { useGetTasksQuery } from '../../services/taskService';
import { useGetProjectsQuery } from '../../services/projectService';

const StyledCalendar = styled.div`
  padding: 24px;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 18px;
  box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.18);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.22);
  height: calc(100vh - 64px - 32px);
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - 64px - 32px);
  overflow: hidden;
  box-sizing: border-box;
  transition: background 0.3s;

  @media (max-width: 768px) {
    padding: 8px;
    border-radius: 8px;
    height: auto;
    min-height: 100vh;
  }

  .ant-picker-calendar {
    height: 100%;
    max-height: 100%;
    display: flex;
    flex-direction: column;
    flex: 1 1 0;
    overflow: hidden;
    box-sizing: border-box;

    .ant-picker-panel {
      background: transparent;
      
      .ant-picker-cell {
        .ant-picker-cell-inner {
          min-height: 88px;
          height: auto;
          padding: 4px;
          background: transparent;
          border-radius: 10px;
          transition: background 0.2s;
          
          &:hover {
            background: rgba(255,255,255,0.6);
          }
          
          &::before {
            border: none !important;
          }
        }
        
        &.ant-picker-cell-today .ant-picker-cell-inner::before {
          border: 2px solid #1890ff !important;
        }
        
        &.ant-picker-cell-selected .ant-picker-cell-inner {
          background: rgba(24, 144, 255, 0.08);
          
          &::before {
            border: 2px solid #1890ff !important;
          }
        }
      }
    }
    
    .events {
      list-style: none;
      margin: 0;
      padding: 0;
      
      li {
        font-size: 13px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        margin-bottom: 3px;
        padding: 2px 8px 2px 4px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        gap: 6px;
        font-weight: 500;
        cursor: pointer;
        transition: background 0.2s;
        
        &.event-task {
          background: linear-gradient(90deg, #fff7e6 60%, #ffe7ba 100%);
          border-left: 3px solid #faad14;
          color: #ad6800;
        }
        
        &.event-project {
          background: linear-gradient(90deg, #f6ffed 60%, #d9f7be 100%);
          border-left: 3px solid #52c41a;
          color: #237804;
        }
        
        &.event-project-start {
          background: linear-gradient(90deg, #e6f7ff 60%, #bae7ff 100%);
          border-left: 3px solid #1890ff;
          color: #0050b3;
        }
        &:hover {
          background: rgba(24, 144, 255, 0.10);
        }
        .event-icon {
          font-size: 14px;
          margin-right: 2px;
        }
      }
    }
  }
`;

const EventModal = styled(Modal)`
  .ant-modal-content {
    border-radius: 18px;
    background: rgba(255,255,255,0.85);
    box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.18);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    border: 1px solid rgba(255,255,255,0.22);
    padding: 0;
    @media (max-width: 600px) {
      border-radius: 8px;
      min-width: unset;
    }
  }
  .ant-modal-header {
    border-radius: 18px 18px 0 0;
    background: transparent;
    border-bottom: none;
    padding: 20px 24px 10px 24px;
    @media (max-width: 600px) {
      padding: 10px 12px 4px 12px;
    }
  }
  .ant-modal-title {
    font-size: 20px;
    font-weight: 700;
    color: #222;
  }
  .ant-modal-body {
    padding: 24px;
    @media (max-width: 600px) {
      padding: 12px;
    }
  }
  .ant-modal-footer {
    border-top: none;
    padding: 10px 24px 20px 24px;
    @media (max-width: 600px) {
      padding: 8px 12px 10px 12px;
    }
  }
`;

// Transform real data into calendar events
const transformToCalendarEvents = (tasks: any[], projects: any[]) => {
  const events: Record<string, any[]> = {};
  
  // Add tasks with due dates
  tasks?.forEach(task => {
    if (task.dueDate) {
      const dateKey = dayjs(task.dueDate).format('YYYY-MM-DD');
      if (!events[dateKey]) events[dateKey] = [];
      
      events[dateKey].push({
        type: 'task',
        title: task.title,
        time: dayjs(task.dueDate).format('h:mm A'),
        description: task.description || 'No description',
        status: task.status,
        priority: task.priority,
        projectName: task.project?.name || 'No Project',
        assignee: task.assignee?.name || 'Unassigned'
      });
    }
  });
  
  // Add project deadlines
  projects?.forEach(project => {
    if (project.endDate) {
      const dateKey = dayjs(project.endDate).format('YYYY-MM-DD');
      if (!events[dateKey]) events[dateKey] = [];
      
      events[dateKey].push({
        type: 'project',
        title: `${project.name} Deadline`,
        time: 'All Day',
        description: project.description || 'Project deadline',
        status: project.status,
        projectName: project.name
      });
    }
    
    // Add project start dates
    if (project.startDate) {
      const dateKey = dayjs(project.startDate).format('YYYY-MM-DD');
      if (!events[dateKey]) events[dateKey] = [];
      
      events[dateKey].push({
        type: 'project-start',
        title: `${project.name} Start`,
        time: 'All Day',
        description: project.description || 'Project start date',
        status: project.status,
        projectName: project.name
      });
    }
  });
  
  return events;
};

const CalendarPage: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedEvents, setSelectedEvents] = useState<any[]>([]);

  // Fetch real data from APIs
  const { data: tasksData, isLoading: tasksLoading } = useGetTasksQuery({ 
    page: 0, 
    size: 1000 
  });
  const { data: projectsData, isLoading: projectsLoading } = useGetProjectsQuery({ 
    page: 0, 
    size: 1000 
  });

  // Get all tasks from tasks API
  const allTasks = useMemo(() => {
    return tasksData?.content || [];
  }, [tasksData]);

  // Transform API data into calendar events
  const calendarEvents = useMemo(() => {
    if (!allTasks.length || !projectsData?.content) return {};
    return transformToCalendarEvents(allTasks, projectsData.content);
  }, [allTasks, projectsData]);

  const getEvents = (value: Dayjs) => {
    const currentDate = value.format('YYYY-MM-DD');
    return calendarEvents[currentDate] || [];
  };

  const dateCellRender = (value: Dayjs) => {
  const events = getEvents(value);
  return (
    <ul className="events" aria-label={`Events for ${value.format('MMMM D, YYYY')}`}> 
      {events.map((event: any, index: number) => {
        let icon = null;
        if (event.type === 'task') icon = <CheckCircleOutlined className="event-icon" style={{ color: '#faad14' }} />;
        else if (event.type === 'project') icon = <CalendarOutlined className="event-icon" style={{ color: '#52c41a' }} />;
        else if (event.type === 'project-start') icon = <ClockCircleOutlined className="event-icon" style={{ color: '#1890ff' }} />;
        return (
          <li key={index} className={`event-${event.type}`} tabIndex={0} title={event.title} aria-label={event.title}>
            {icon}
            <span>{event.title}</span>
          </li>
        );
      })}
    </ul>
  );
};

  const onSelect = (value: Dayjs) => {
    setSelectedDate(value);
    const events = getEvents(value);
    setSelectedEvents(events);
    if (events.length > 0) {
      setIsModalVisible(true);
    }
  };

  const handleAddEvent = () => {
    // Implement add event functionality here
    console.log('Add new event for', selectedDate.format('YYYY-MM-DD'));
  };

  return (
    <StyledCalendar>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ fontWeight: 700, fontSize: 28, margin: 0 }}>Calendar</h2>
        <div className="calendar-fab-wrapper">
          <Button 
            type="primary" 
            icon={<PlusOutlined />} 
            onClick={handleAddEvent}
            className="calendar-fab"
            aria-label="Add Event"
          >
            <span className="calendar-fab-label">Add Event</span>
          </Button>
        </div>
      </div>
      <style>{`
        .calendar-fab-wrapper {
          position: relative;
        }
        .calendar-fab {
          box-shadow: 0 4px 16px rgba(24,144,255,0.12);
          border-radius: 50px;
          font-weight: 600;
          transition: box-shadow 0.2s;
        }
        @media (max-width: 600px) {
          .calendar-fab-wrapper {
            position: fixed;
            right: 16px;
            bottom: 24px;
            z-index: 1000;
            margin: 0;
          }
          .calendar-fab {
            border-radius: 50%;
            width: 56px;
            height: 56px;
            padding: 0;
            font-size: 24px;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 8px 32px rgba(24,144,255,0.18);
          }
          .calendar-fab-label {
            display: none;
          }
        }
      `}</style>
      
      <Spin spinning={tasksLoading || projectsLoading}>
        <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
          <Calendar 
            mode="month"
            value={selectedDate}
            onSelect={onSelect}
            dateCellRender={dateCellRender}
            style={{ flex: 1, minHeight: 0 }}
          />
        </div>
      </Spin>
      
      <EventModal
        title={`Events for ${selectedDate.format('MMMM D, YYYY')}`}
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setIsModalVisible(false)}>
            Close
          </Button>
        ]}
      >
        {selectedEvents.length > 0 ? (
          <List
            itemLayout="horizontal"
            dataSource={selectedEvents}
            renderItem={(event: any) => (
              <List.Item>
                <List.Item.Meta
                  avatar={
                    <Badge 
                      color={
                        event.type === 'task' ? 'orange' : 
                        event.type === 'project' ? 'green' : 'blue'
                      }
                    />
                  }
                  title={`${event.time} - ${event.title}`}
                  description={
                    <div>
                      <div>{event.description}</div>
                      {event.projectName && <div><strong>Project:</strong> {event.projectName}</div>}
                      {event.assignee && <div><strong>Assignee:</strong> {event.assignee}</div>}
                      {event.status && <div><strong>Status:</strong> {event.status}</div>}
                      {event.priority && <div><strong>Priority:</strong> {event.priority}</div>}
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        ) : (
          <p>No events scheduled for this day.</p>
        )}
      </EventModal>
    </StyledCalendar>
  );
};

export default CalendarPage;
