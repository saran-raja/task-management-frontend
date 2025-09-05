import React, { useState } from 'react';
import {
  Card,
  Row,
  Col,
  DatePicker,
  Button,
  Table,
  Statistic,
  Progress,
  Tag,
  Space,
  Typography,
  Select,
  Tabs,
  Empty,
  Tooltip,
  message,
} from 'antd';
import {
  ClockCircleOutlined,
  DollarOutlined,
  RiseOutlined,
  DownloadOutlined,
  CalendarOutlined,
  ProjectOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import {
  useGetProductivityAnalyticsQuery,
  useGetUserTimeSessionsQuery,
  ProductivityAnalytics,
  TimeSession,
} from '../../services/timeTrackingService';
import dayjs from 'dayjs';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;
const { TabPane } = Tabs;

const TimeReportsPage: React.FC = () => {
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
    dayjs().subtract(30, 'days'),
    dayjs(),
  ]);
  const [activeTab, setActiveTab] = useState('overview');

  const { data: analyticsData, isLoading: analyticsLoading } = useGetProductivityAnalyticsQuery({
    startDate: dateRange[0].toISOString(),
    endDate: dateRange[1].toISOString(),
  });

  const { data: sessionsData, isLoading: sessionsLoading } = useGetUserTimeSessionsQuery({
    page: 0,
    size: 100,
  });

  const analytics = analyticsData;
  const sessions = sessionsData?.content || [];

  const handleDateRangeChange = (dates: any) => {
    if (dates && dates.length === 2) {
      setDateRange([dates[0], dates[1]]);
    }
  };

  const handleExport = () => {
    message.info('Export functionality will be implemented');
  };

  const formatHours = (hours: number) => {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h}h ${m}m`;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  // Table columns for time sessions
  const sessionColumns: ColumnsType<TimeSession> = [
    {
      title: 'Date',
      dataIndex: 'startTime',
      key: 'date',
      render: (startTime: string) => dayjs(startTime).format('MMM DD, YYYY'),
      sorter: (a, b) => dayjs(a.startTime).unix() - dayjs(b.startTime).unix(),
    },
    {
      title: 'Task',
      dataIndex: 'taskTitle',
      key: 'task',
      ellipsis: true,
    },
    {
      title: 'Project',
      dataIndex: 'projectName',
      key: 'project',
      render: (project: string) => project || '-',
    },
    {
      title: 'Duration',
      dataIndex: 'hours',
      key: 'duration',
      render: (hours: number) => formatHours(hours || 0),
      sorter: (a, b) => (a.hours || 0) - (b.hours || 0),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors = {
          COMPLETED: 'green',
          ACTIVE: 'blue',
          PAUSED: 'orange',
          CANCELLED: 'red',
        };
        return <Tag color={colors[status as keyof typeof colors]}>{status}</Tag>;
      },
    },
    {
      title: 'Billable',
      dataIndex: 'isBillable',
      key: 'billable',
      render: (isBillable: boolean, record: TimeSession) => (
        <Space>
          {isBillable ? (
            <Tag color="gold" icon={<DollarOutlined />}>
              {record.billableAmount ? formatCurrency(record.billableAmount) : 'Billable'}
            </Tag>
          ) : (
            <Tag>Non-billable</Tag>
          )}
        </Space>
      ),
    },
  ];

  // Project breakdown columns
  const projectColumns: ColumnsType<any> = [
    {
      title: 'Project',
      dataIndex: 'projectName',
      key: 'project',
    },
    {
      title: 'Hours',
      dataIndex: 'hours',
      key: 'hours',
      render: (hours: number) => formatHours(hours),
      sorter: (a, b) => a.hours - b.hours,
    },
    {
      title: 'Percentage',
      dataIndex: 'percentage',
      key: 'percentage',
      render: (percentage: number) => (
        <Space>
          <Progress percent={percentage} size="small" style={{ width: 100 }} />
          <Text>{percentage.toFixed(1)}%</Text>
        </Space>
      ),
    },
    {
      title: 'Billable Hours',
      dataIndex: 'billableHours',
      key: 'billableHours',
      render: (hours: number) => formatHours(hours),
    },
    {
      title: 'Tasks',
      dataIndex: 'taskCount',
      key: 'taskCount',
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ marginBottom: 24 }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={2}>
              <ClockCircleOutlined /> Time Reports & Analytics
            </Title>
          </Col>
          <Col>
            <Space>
              <RangePicker
                value={dateRange}
                onChange={handleDateRangeChange}
                format="MMM DD, YYYY"
              />
              <Button icon={<DownloadOutlined />} onClick={handleExport}>
                Export
              </Button>
            </Space>
          </Col>
        </Row>
      </div>

      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        <TabPane tab="Overview" key="overview">
          {analyticsLoading ? (
            <Card loading />
          ) : analytics ? (
            <>
              {/* Key Metrics */}
              <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col xs={24} sm={12} md={6}>
                  <Card>
                    <Statistic
                      title="Total Hours"
                      value={analytics.totalHours}
                      precision={1}
                      suffix="hrs"
                      prefix={<ClockCircleOutlined />}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card>
                    <Statistic
                      title="Billable Hours"
                      value={analytics.billableHours}
                      precision={1}
                      suffix="hrs"
                      prefix={<DollarOutlined />}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card>
                    <Statistic
                      title="Total Sessions"
                      value={analytics.totalSessions}
                      prefix={<CalendarOutlined />}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Card>
                    <Statistic
                      title="Billable Amount"
                      value={analytics.billableAmount}
                      precision={2}
                      prefix="$"
                    />
                  </Card>
                </Col>
              </Row>

              {/* Daily Productivity Chart */}
              <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col xs={24} lg={16}>
                  <Card title="Daily Productivity" extra={<RiseOutlined />}>
                    {analytics.dailyProductivity.length > 0 ? (
                      <div style={{ height: 300 }}>
                        {/* Placeholder for chart - would integrate with Chart.js or similar */}
                        <div style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center', 
                          height: '100%',
                          background: '#fafafa',
                          border: '1px dashed #d9d9d9'
                        }}>
                          <Text type="secondary">Daily productivity chart would be rendered here</Text>
                        </div>
                      </div>
                    ) : (
                      <Empty description="No productivity data available" />
                    )}
                  </Card>
                </Col>
                <Col xs={24} lg={8}>
                  <Card title="Productivity Insights">
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <div>
                        <Text strong>Average Hours/Day</Text>
                        <div>{formatHours(analytics.averageHoursPerDay)}</div>
                      </div>
                      <div>
                        <Text strong>Most Productive Day</Text>
                        <div>{analytics.trends.mostProductiveDay}</div>
                      </div>
                      <div>
                        <Text strong>Average Session Length</Text>
                        <div>{formatHours(analytics.trends.averageSessionLength)}</div>
                      </div>
                      <div>
                        <Text strong>Week over Week</Text>
                        <div>
                          <Tag color={analytics.trends.weekOverWeekChange >= 0 ? 'green' : 'red'}>
                            {analytics.trends.weekOverWeekChange >= 0 ? '+' : ''}
                            {analytics.trends.weekOverWeekChange.toFixed(1)}%
                          </Tag>
                        </div>
                      </div>
                    </Space>
                  </Card>
                </Col>
              </Row>

              {/* Project Breakdown */}
              <Card title="Project Time Breakdown" style={{ marginBottom: 24 }}>
                <Table
                  columns={projectColumns}
                  dataSource={analytics.projectBreakdown}
                  rowKey="projectId"
                  pagination={false}
                  size="small"
                />
              </Card>
            </>
          ) : (
            <Empty description="No analytics data available" />
          )}
        </TabPane>

        <TabPane tab="Time Sessions" key="sessions">
          <Card>
            <Table
              columns={sessionColumns}
              dataSource={sessions}
              rowKey="id"
              loading={sessionsLoading}
              pagination={{
                pageSize: 20,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) =>
                  `${range[0]}-${range[1]} of ${total} sessions`,
              }}
            />
          </Card>
        </TabPane>

        <TabPane tab="Task Analysis" key="tasks">
          <Card title="Task Time Analysis">
            {analytics?.taskBreakdown ? (
              <Table
                columns={[
                  {
                    title: 'Task',
                    dataIndex: 'taskTitle',
                    key: 'task',
                    ellipsis: true,
                  },
                  {
                    title: 'Actual Hours',
                    dataIndex: 'hours',
                    key: 'hours',
                    render: (hours: number) => formatHours(hours),
                  },
                  {
                    title: 'Estimated Hours',
                    dataIndex: 'estimatedHours',
                    key: 'estimated',
                    render: (hours: number) => hours ? formatHours(hours) : '-',
                  },
                  {
                    title: 'Variance',
                    dataIndex: 'variance',
                    key: 'variance',
                    render: (variance: number) => {
                      if (variance === undefined) return '-';
                      const color = variance > 0 ? 'red' : 'green';
                      return (
                        <Tag color={color}>
                          {variance > 0 ? '+' : ''}{variance.toFixed(1)}h
                        </Tag>
                      );
                    },
                  },
                  {
                    title: 'Status',
                    dataIndex: 'status',
                    key: 'status',
                    render: (status: string, record: any) => (
                      <Space>
                        <Tag color={record.isCompleted ? 'green' : 'blue'}>
                          {status}
                        </Tag>
                        {record.isCompleted && <CheckCircleOutlined style={{ color: '#52c41a' }} />}
                      </Space>
                    ),
                  },
                ]}
                dataSource={analytics.taskBreakdown}
                rowKey="taskId"
                pagination={false}
                size="small"
              />
            ) : (
              <Empty description="No task analysis data available" />
            )}
          </Card>
        </TabPane>
      </Tabs>
    </div>
  );
};

export default TimeReportsPage;
