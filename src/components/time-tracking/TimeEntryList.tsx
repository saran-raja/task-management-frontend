import React, { useState } from 'react';
import {
  Table,
  Card,
  Button,
  Space,
  Tag,
  Typography,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  Switch,
  message,
  Popconfirm,
  Tooltip,
} from 'antd';
import {
  EditOutlined,
  DeleteOutlined,
  DollarOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import {
  useGetTimeEntriesByTaskQuery,
  useUpdateTimeEntryMutation,
  useDeleteTimeEntryMutation,
  TimeEntry,
  TimeEntryRequest,
} from '../../services/timeEntryService';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;

interface TimeEntryListProps {
  taskId: string;
  showTitle?: boolean;
}

const TimeEntryList: React.FC<TimeEntryListProps> = ({ 
  taskId, 
  showTitle = true 
}) => {
  const [editingEntry, setEditingEntry] = useState<TimeEntry | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();

  const { data: timeEntriesData, isLoading } = useGetTimeEntriesByTaskQuery({ taskId });
  const [updateTimeEntry, { isLoading: isUpdating }] = useUpdateTimeEntryMutation();
  const [deleteTimeEntry, { isLoading: isDeleting }] = useDeleteTimeEntryMutation();

  const timeEntries = timeEntriesData?.data?.content || [];

  const handleEdit = (entry: TimeEntry) => {
    setEditingEntry(entry);
    setIsModalVisible(true);
    form.setFieldsValue({
      durationMinutes: entry.durationMinutes,
      description: entry.description,
      type: entry.type,
      billable: entry.billable,
      hourlyRate: entry.hourlyRate,
    });
  };

  const handleModalOk = async () => {
    if (!editingEntry) return;

    try {
      const values = await form.validateFields();
      const timeEntryRequest: TimeEntryRequest = {
        taskId,
        ...values,
      };

      const result = await updateTimeEntry({
        id: editingEntry.id,
        timeEntry: timeEntryRequest,
      }).unwrap();

      if (result.success) {
        message.success('Time entry updated successfully');
        setIsModalVisible(false);
        setEditingEntry(null);
        form.resetFields();
      }
    } catch (error: any) {
      message.error(error?.data?.message || 'Failed to update time entry');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteTimeEntry(id).unwrap();
      message.success('Time entry deleted successfully');
    } catch (error: any) {
      message.error(error?.data?.message || 'Failed to delete time entry');
    }
  };

  const getTypeColor = (type: TimeEntry['type']) => {
    const colors = {
      WORK: 'blue',
      MEETING: 'green',
      RESEARCH: 'purple',
      TESTING: 'orange',
      DOCUMENTATION: 'cyan',
      REVIEW: 'magenta',
      BREAK: 'red',
    };
    return colors[type] || 'default';
  };

  const columns = [
    {
      title: 'Date',
      dataIndex: 'startTime',
      key: 'startTime',
      render: (startTime: string) => dayjs(startTime).format('MMM DD, YYYY'),
      width: 120,
    },
    {
      title: 'Duration',
      dataIndex: 'formattedDuration',
      key: 'formattedDuration',
      render: (duration: string) => (
        <Space>
          <ClockCircleOutlined />
          <Text strong>{duration}</Text>
        </Space>
      ),
      width: 100,
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type: TimeEntry['type']) => (
        <Tag color={getTypeColor(type)}>
          {type.replace('_', ' ')}
        </Tag>
      ),
      width: 120,
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      render: (description: string) => (
        <Text ellipsis style={{ maxWidth: 200 }}>
          {description || 'No description'}
        </Text>
      ),
      ellipsis: true,
    },
    {
      title: 'User',
      dataIndex: 'userName',
      key: 'userName',
      width: 120,
    },
    {
      title: 'Billable',
      dataIndex: 'billable',
      key: 'billable',
      render: (billable: boolean, record: TimeEntry) => (
        <Space>
          {billable ? (
            <Tag color="green" icon={<DollarOutlined />}>
              Billable
            </Tag>
          ) : (
            <Tag>Non-billable</Tag>
          )}
          {record.totalCost && (
            <Tooltip title={`Rate: $${record.hourlyRate}/hr`}>
              <Text type="secondary">${record.totalCost.toFixed(2)}</Text>
            </Tooltip>
          )}
        </Space>
      ),
      width: 140,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: TimeEntry) => (
        <Space>
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
            size="small"
          />
          <Popconfirm
            title="Are you sure you want to delete this time entry?"
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              size="small"
            />
          </Popconfirm>
        </Space>
      ),
      width: 100,
      fixed: 'right' as const,
    },
  ];

  const totalMinutes = timeEntries.reduce((sum, entry) => sum + entry.durationMinutes, 0);
  const totalHours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;
  const totalCost = timeEntries.reduce((sum, entry) => sum + (entry.totalCost || 0), 0);

  return (
    <>
      <Card
        title={showTitle ? "Time Entries" : undefined}
        extra={
          <Space>
            <Text strong>
              Total: {totalHours}h {remainingMinutes}m
            </Text>
            {totalCost > 0 && (
              <Text strong type="success">
                ${totalCost.toFixed(2)}
              </Text>
            )}
          </Space>
        }
      >
        <Table
          columns={columns}
          dataSource={timeEntries}
          rowKey="id"
          loading={isLoading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} entries`,
          }}
          scroll={{ x: 800 }}
          size="small"
        />
      </Card>

      <Modal
        title="Edit Time Entry"
        open={isModalVisible}
        onOk={handleModalOk}
        onCancel={() => {
          setIsModalVisible(false);
          setEditingEntry(null);
          form.resetFields();
        }}
        confirmLoading={isUpdating}
        width={500}
      >
        <Form
          form={form}
          layout="vertical"
        >
          <Form.Item
            name="durationMinutes"
            label="Duration (minutes)"
            rules={[
              { required: true, message: 'Please enter duration' },
              { type: 'number', min: 1, message: 'Duration must be at least 1 minute' }
            ]}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="Enter duration in minutes"
              min={1}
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
            name="type"
            label="Activity Type"
            rules={[{ required: true, message: 'Please select activity type' }]}
          >
            <Select placeholder="Select activity type">
              <Option value="WORK">Work</Option>
              <Option value="MEETING">Meeting</Option>
              <Option value="RESEARCH">Research</Option>
              <Option value="TESTING">Testing</Option>
              <Option value="DOCUMENTATION">Documentation</Option>
              <Option value="REVIEW">Review</Option>
              <Option value="BREAK">Break</Option>
            </Select>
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
            label="Hourly Rate"
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="Enter hourly rate"
              min={0}
              step={0.01}
              prefix="$"
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default TimeEntryList;
