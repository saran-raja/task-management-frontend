import React, { useState } from 'react';
import {
  Card,
  Row,
  Col,
  Button,
  Select,
  DatePicker,
  Space,
  Typography,
  Tabs,
  Table,
  Progress,
  Statistic,
  Empty,
  Spin,
  Tag,
  Avatar,
  List,
  Alert,
} from 'antd';
import {
  DownloadOutlined,
  BarChartOutlined,
  TeamOutlined,
  ProjectOutlined,
  ClockCircleOutlined,
  RiseOutlined,
  ExclamationCircleOutlined,
  CheckCircleOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import {
  useGetProductivityMetricsQuery,
  useGetProjectSummaryQuery,
  useGetOverdueTasksQuery,
  useGetTeamWorkloadQuery,
  useGetTaskCompletionTrendsQuery,
  useExportReportMutation,
} from '../../services/reportService';
import { useGetProjectsQuery } from '../../services/projectService';
import { useGetTeamsQuery } from '../../services/teamService';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;
const { Option } = Select;

const ReportsPage: React.FC = () => {
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
    dayjs().subtract(30, 'days'),
    dayjs(),
  ]);
  const [selectedTeam, setSelectedTeam] = useState<string | undefined>();
  const [selectedProject, setSelectedProject] = useState<string | undefined>();

  const { data: projects } = useGetProjectsQuery({ page: 0, size: 100 });
  const { data: teams } = useGetTeamsQuery({ page: 0, size: 100 });

  const { data: productivityMetrics, isLoading: loadingProductivity } = useGetProductivityMetricsQuery({
    startDate: dateRange[0].toISOString(),
    endDate: dateRange[1].toISOString(),
    teamId: selectedTeam,
  });

  const { data: overdueTasks, isLoading: loadingOverdue } = useGetOverdueTasksQuery({
    projectId: selectedProject,
    page: 0,
    size: 10,
  });

  const { data: teamWorkload, isLoading: loadingWorkload } = useGetTeamWorkloadQuery(
    {
      teamId: selectedTeam!,
      startDate: dateRange[0].toISOString(),
      endDate: dateRange[1].toISOString(),
    },
    { skip: !selectedTeam }
  );

  const { data: completionTrends, isLoading: loadingTrends } = useGetTaskCompletionTrendsQuery({
    startDate: dateRange[0].toISOString(),
    endDate: dateRange[1].toISOString(),
    teamId: selectedTeam,
    projectId: selectedProject,
    granularity: 'WEEKLY',
  });

  const [exportReport] = useExportReportMutation();

  const handleExport = async (reportType: string, format: 'CSV' | 'EXCEL' | 'PDF') => {
    try {
      const blob = await exportReport({
        reportType,
        format,
        filters: {
          startDate: dateRange[0].toISOString(),
          endDate: dateRange[1].toISOString(),
          teamId: selectedTeam,
          projectId: selectedProject,
        },
        includeCharts: format === 'PDF',
      }).unwrap();

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${reportType}_${dayjs().format('YYYY-MM-DD')}.${format.toLowerCase()}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const getBurnoutRiskColor = (risk: string) => {
    switch (risk) {
      case 'HIGH': return 'red';
      case 'MEDIUM': return 'orange';
      case 'LOW': return 'green';
      default: return 'default';
    }
  };

  const overdueColumns = [
    {
      title: 'Task',
      dataIndex: 'title',
      key: 'title',
      render: (title: string, record: any) => (
        <div>
          <Text strong>{title}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {record.project.name}
          </Text>
        </div>
      ),
    },
    {
      title: 'Assignee',
      dataIndex: ['assignee', 'name'],
      key: 'assignee',
      render: (name: string) => (
        <Space>
          <Avatar size="small">{name?.charAt(0)}</Avatar>
          <Text>{name}</Text>
        </Space>
      ),
    },
    {
      title: 'Due Date',
      dataIndex: 'dueDate',
      key: 'dueDate',
      render: (date: string) => dayjs(date).format('MMM DD, YYYY'),
    },
    {
      title: 'Days Overdue',
      dataIndex: 'daysPastDue',
      key: 'daysPastDue',
      render: (days: number) => (
        <Tag color="red">{days} days</Tag>
      ),
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: string) => (
        <Tag color={priority === 'HIGH' ? 'red' : priority === 'MEDIUM' ? 'orange' : 'blue'}>
          {priority}
        </Tag>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ marginBottom: '24px' }}>
        <Title level={2}>Reports & Analytics</Title>
        
        <Card style={{ marginBottom: '24px' }}>
          <Space wrap>
            <RangePicker
              value={dateRange}
              onChange={(dates) => dates && setDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs])}
              style={{ width: 300 }}
            />
            <Select
              placeholder="Select Team"
              style={{ width: 200 }}
              value={selectedTeam}
              onChange={setSelectedTeam}
              allowClear
            >
              {teams?.content?.map((team) => (
                <Option key={team.id} value={team.id}>
                  {team.name}
                </Option>
              ))}
            </Select>
            <Select
              placeholder="Select Project"
              style={{ width: 200 }}
              value={selectedProject}
              onChange={setSelectedProject}
              allowClear
            >
              {projects?.content?.map((project) => (
                <Option key={project.id} value={project.id}>
                  {project.name}
                </Option>
              ))}
            </Select>
            <Button
              type="primary"
              icon={<DownloadOutlined />}
              onClick={() => handleExport('productivity', 'PDF')}
            >
              Export PDF
            </Button>
          </Space>
        </Card>
      </div>

      <Tabs 
        defaultActiveKey="overview"
        items={[
          {
            key: 'overview',
            label: 'Overview',
            children: (
              <>
                <Row gutter={[16, 16]}>
                  <Col xs={24} sm={12} md={6}>
                    <Card>
                      <Statistic
                        title="Tasks Completed"
                        value={productivityMetrics?.tasksCompleted || 0}
                        prefix={<CheckCircleOutlined />}
                        valueStyle={{ color: '#3f8600' }}
                      />
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} md={6}>
                    <Card>
                      <Statistic
                        title="Tasks Created"
                        value={productivityMetrics?.tasksCreated || 0}
                        prefix={<PlusOutlined />}
                        valueStyle={{ color: '#1890ff' }}
                      />
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} md={6}>
                    <Card>
                      <Statistic
                        title="Avg. Completion Time"
                        value={productivityMetrics?.averageCompletionTime || 0}
                        suffix="hours"
                        prefix={<ClockCircleOutlined />}
                      />
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} md={6}>
                    <Card>
                      <Statistic
                        title="Productivity Score"
                        value={productivityMetrics?.productivityScore || 0}
                        suffix="/100"
                        prefix={<RiseOutlined />}
                        valueStyle={{ 
                          color: (productivityMetrics?.productivityScore || 0) > 70 ? '#3f8600' : '#cf1322' 
                        }}
                      />
                    </Card>
                  </Col>
                </Row>

                {productivityMetrics?.burnoutRisk && (
                  <Alert
                    message="Burnout Risk Assessment"
                    description={`Current burnout risk level: ${productivityMetrics.burnoutRisk}`}
                    type={productivityMetrics.burnoutRisk === 'HIGH' ? 'error' : 
                          productivityMetrics.burnoutRisk === 'MEDIUM' ? 'warning' : 'success'}
                    style={{ marginTop: 16 }}
                    showIcon
                  />
                )}
              </>
            )
          },
          {
            key: 'workload',
            label: 'Team Workload',
            children: selectedTeam ? (
              <Card title="Team Workload Analysis" loading={loadingWorkload}>
                {teamWorkload && (
                  <>
                    <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                      <Col span={8}>
                        <Statistic
                          title="Average Workload"
                          value={teamWorkload.averageWorkload}
                          suffix="tasks"
                        />
                      </Col>
                      <Col span={8}>
                        <Statistic
                          title="Total Active Tasks"
                          value={teamWorkload.totalActiveTasks}
                        />
                      </Col>
                      <Col span={8}>
                        <Statistic
                          title="Team Members"
                          value={teamWorkload.members.length}
                        />
                      </Col>
                    </Row>

                    <List
                      header={<Text strong>Team Member Workload</Text>}
                      dataSource={teamWorkload.members}
                      renderItem={(member) => (
                        <List.Item>
                          <List.Item.Meta
                            avatar={<Avatar>{member.name.charAt(0)}</Avatar>}
                            title={member.name}
                            description={
                              <Space direction="vertical" style={{ width: '100%' }}>
                                <div>
                                  <Text>Active: {member.activeTasks} | </Text>
                                  <Text>Completed: {member.completedTasks} | </Text>
                                  <Text>Overdue: {member.overdueTasks}</Text>
                                </div>
                                <Progress
                                  percent={member.workloadScore}
                                  size="small"
                                  status={member.workloadScore > 80 ? 'exception' : 'normal'}
                                />
                                <Tag color={getBurnoutRiskColor(member.burnoutRisk)}>
                                  {member.burnoutRisk} Risk
                                </Tag>
                              </Space>
                            }
                          />
                        </List.Item>
                      )}
                    />
                  </>
                )}
              </Card>
            ) : (
              <Card>
                <Empty description="Please select a team to view workload analysis" />
              </Card>
            )
          },
          {
            key: 'overdue',
            label: 'Overdue Tasks',
            children: (
              <Card 
                title="Overdue Tasks" 
                loading={loadingOverdue}
                extra={
                  <Button
                    icon={<DownloadOutlined />}
                    onClick={() => handleExport('overdue-tasks', 'CSV')}
                  >
                    Export CSV
                  </Button>
                }
              >
                <Table
                  dataSource={overdueTasks?.content || []}
                  columns={overdueColumns}
                  pagination={{
                    total: overdueTasks?.totalElements,
                    pageSize: 10,
                    showSizeChanger: false,
                  }}
                  rowKey="id"
                />
              </Card>
            )
          },
          {
            key: 'trends',
            label: 'Trends',
            children: (
              <Card title="Task Completion Trends" loading={loadingTrends}>
                {completionTrends ? (
                  <div>
                    <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                      <Col span={8}>
                        <Statistic
                          title="Total Completed"
                          value={completionTrends.completedTasks}
                          valueStyle={{ color: '#3f8600' }}
                        />
                      </Col>
                      <Col span={8}>
                        <Statistic
                          title="Total Created"
                          value={completionTrends.createdTasks}
                          valueStyle={{ color: '#1890ff' }}
                        />
                      </Col>
                      <Col span={8}>
                        <Statistic
                          title="Avg. Completion Time"
                          value={completionTrends.averageCompletionTime}
                          suffix="hours"
                        />
                      </Col>
                    </Row>
                    
                    {/* Add chart component here when available */}
                    <Alert
                      message="Chart visualization will be available when chart library is integrated"
                      type="info"
                      style={{ marginTop: 16 }}
                    />
                  </div>
                ) : (
                  <Empty description="No trend data available for the selected period" />
                )}
              </Card>
            )
          }
        ]}
      />
    </div>
  );
};

export default ReportsPage;
