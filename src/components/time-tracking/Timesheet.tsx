import React, { useState } from 'react';
import { Card, Table, DatePicker, Select, Button, Space, Typography, Tag, Statistic, Row, Col } from 'antd';
import { DownloadOutlined, CalendarOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { 
  useGetDailyTimesheetQuery,
  useGetWeeklyTimesheetQuery,
  TimesheetResponse,
  TimesheetEntry
} from '../../services/timeTrackingService';
import dayjs, { Dayjs } from 'dayjs';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

interface TimesheetProps {
  userId?: string; // Optional for manager view
}

const Timesheet: React.FC<TimesheetProps> = ({ userId }) => {
  const [viewType, setViewType] = useState<'daily' | 'weekly'>('weekly');
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());

  // API queries
  const { data: dailyTimesheet, isLoading: isDailyLoading } = useGetDailyTimesheetQuery(
    selectedDate.format('YYYY-MM-DD'),
    { skip: viewType !== 'daily' }
  );

  const { data: weeklyTimesheet, isLoading: isWeeklyLoading } = useGetWeeklyTimesheetQuery(
    selectedDate.format('YYYY-MM-DD'),
    { skip: viewType !== 'weekly' }
  );

  const currentTimesheet = viewType === 'daily' ? dailyTimesheet : weeklyTimesheet;
  const isLoading = viewType === 'daily' ? isDailyLoading : isWeeklyLoading;

  const columns = [
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      render: (date: string) => dayjs(date).format('MMM DD, YYYY'),
      sorter: (a: TimesheetEntry, b: TimesheetEntry) => dayjs(a.date).unix() - dayjs(b.date).unix(),
    },
    {
      title: 'Task',
      dataIndex: 'taskTitle',
      key: 'taskTitle',
      render: (title: string, record: TimesheetEntry) => (
        <div>
          <div>{title}</div>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {record.projectName}
          </Text>
        </div>
      ),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      render: (description: string) => description || '-',
    },
    {
      title: 'Hours',
      dataIndex: 'hours',
      key: 'hours',
      render: (hours: number) => `${hours.toFixed(2)}h`,
      sorter: (a: TimesheetEntry, b: TimesheetEntry) => a.hours - b.hours,
    },
    {
      title: 'Type',
      dataIndex: 'entryType',
      key: 'entryType',
      render: (type: 'TIMER' | 'MANUAL') => (
        <Tag color={type === 'TIMER' ? 'blue' : 'green'}>
          {type === 'TIMER' ? 'Timer' : 'Manual'}
        </Tag>
      ),
    },
    {
      title: 'Billable',
      dataIndex: 'billable',
      key: 'billable',
      render: (billable: boolean, record: TimesheetEntry) => (
        <div>
          <Tag color={billable ? 'success' : 'default'}>
            {billable ? 'Billable' : 'Non-billable'}
          </Tag>
          {billable && record.hourlyRate && (
            <div>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                ${record.hourlyRate}/hr
              </Text>
            </div>
          )}
        </div>
      ),
    },
  ];

  const handleExport = () => {
    if (!currentTimesheet) return;

    const csvContent = [
      ['Date', 'Task', 'Project', 'Description', 'Hours', 'Type', 'Billable', 'Rate'].join(','),
      ...currentTimesheet.entries.map(entry => [
        dayjs(entry.date).format('YYYY-MM-DD'),
        `"${entry.taskTitle}"`,
        `"${entry.projectName}"`,
        `"${entry.description || ''}"`,
        entry.hours,
        entry.entryType,
        entry.billable ? 'Yes' : 'No',
        entry.hourlyRate || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `timesheet-${currentTimesheet.startDate}-${currentTimesheet.endDate}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <Card
      title={
        <Space>
          <CalendarOutlined />
          <span>Timesheet</span>
          {userId && <Text type="secondary">- {currentTimesheet?.userName}</Text>}
        </Space>
      }
      extra={
        <Space>
          <Select
            value={viewType}
            onChange={setViewType}
            style={{ width: 120 }}
          >
            <Select.Option value="daily">Daily</Select.Option>
            <Select.Option value="weekly">Weekly</Select.Option>
          </Select>
          <DatePicker
            value={selectedDate}
            onChange={(date) => date && setSelectedDate(date)}
            picker={viewType === 'weekly' ? 'week' : 'date'}
          />
          <Button
            icon={<DownloadOutlined />}
            onClick={handleExport}
            disabled={!currentTimesheet?.entries.length}
          >
            Export CSV
          </Button>
        </Space>
      }
    >
      {currentTimesheet && (
        <>
          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col span={6}>
              <Statistic
                title="Total Hours"
                value={currentTimesheet.totalHours}
                precision={2}
                suffix="h"
                prefix={<ClockCircleOutlined />}
              />
            </Col>
            <Col span={6}>
              <Statistic
                title="Billable Hours"
                value={currentTimesheet.billableHours}
                precision={2}
                suffix="h"
                valueStyle={{ color: '#52c41a' }}
              />
            </Col>
            <Col span={6}>
              <Statistic
                title="Total Entries"
                value={currentTimesheet.entries.length}
              />
            </Col>
            <Col span={6}>
              <Statistic
                title="Period"
                value={`${dayjs(currentTimesheet.startDate).format('MMM DD')} - ${dayjs(currentTimesheet.endDate).format('MMM DD')}`}
                valueStyle={{ fontSize: '14px' }}
              />
            </Col>
          </Row>

          {Object.keys(currentTimesheet.projectBreakdown).length > 0 && (
            <Card 
              size="small" 
              title="Project Breakdown" 
              style={{ marginBottom: 16 }}
            >
              <Row gutter={[16, 8]}>
                {Object.entries(currentTimesheet.projectBreakdown).map(([project, hours]) => (
                  <Col span={8} key={project}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Text>{project}</Text>
                      <Text strong>{hours.toFixed(2)}h</Text>
                    </div>
                  </Col>
                ))}
              </Row>
            </Card>
          )}

          <Table
            columns={columns}
            dataSource={currentTimesheet.entries}
            rowKey={(record) => `${record.taskId}-${record.date}`}
            loading={isLoading}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total, range) => 
                `${range[0]}-${range[1]} of ${total} entries`,
            }}
            summary={(pageData) => {
              const totalHours = pageData.reduce((sum, entry) => sum + entry.hours, 0);
              const billableHours = pageData.reduce((sum, entry) => 
                sum + (entry.billable ? entry.hours : 0), 0
              );

              return (
                <Table.Summary.Row>
                  <Table.Summary.Cell index={0} colSpan={3}>
                    <Text strong>Page Total</Text>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={1}>
                    <Text strong>{totalHours.toFixed(2)}h</Text>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={2} colSpan={2}>
                    <Text strong>Billable: {billableHours.toFixed(2)}h</Text>
                  </Table.Summary.Cell>
                </Table.Summary.Row>
              );
            }}
          />
        </>
      )}
    </Card>
  );
};

export default Timesheet;
