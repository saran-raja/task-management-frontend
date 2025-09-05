import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Card, 
  Checkbox, 
  Button, 
  Spin, 
  message, 
  Typography, 
  Space,
  Row,
  Col,
  Table,
  Switch,
  Divider,
  Badge,
  Tooltip,
  Avatar,
  Progress,
  Tabs
} from 'antd';
import { ArrowLeftOutlined, SaveOutlined, SecurityScanOutlined, UserOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { 
  useGetRoleByIdQuery, 
  useGetAllPermissionsQuery, 
  useUpdateRolePermissionsMutation,
  Permission 
} from '../../services/api/rolesApi';
import PermissionGuard from '../../components/common/PermissionGuard';

const { Title, Text } = Typography;

const RolePermissionsPage: React.FC = () => {
  const { roleId } = useParams<{ roleId: string }>();
  const navigate = useNavigate();
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  // API hooks
  const { data: roleResponse, isLoading: roleLoading } = useGetRoleByIdQuery(roleId!);
  const { data: permissionsResponse, isLoading: permissionsLoading } = useGetAllPermissionsQuery();
  const [updateRolePermissions, { isLoading: updating }] = useUpdateRolePermissionsMutation();

  const role = roleResponse?.data;
  const permissionsData = permissionsResponse?.data;

  useEffect(() => {
    if (role && role.permissions) {
      setSelectedPermissions(role.permissions.map((p: Permission) => p.id));
    }
  }, [role]);

  if (roleLoading || permissionsLoading) {
    return (
      <div style={{ padding: 24, textAlign: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!role) {
    return (
      <div style={{ padding: 24, textAlign: 'center' }}>
        <Text>Role not found</Text>
      </div>
    );
  }

  const categories = permissionsData?.categories || {};
  const categorizedPermissions = permissionsData?.categorizedPermissions || {};

  const handlePermissionChange = (permissionId: string, checked: boolean) => {
    setSelectedPermissions(prev => 
      checked 
        ? [...prev, permissionId]
        : prev.filter(id => id !== permissionId)
    );
  };

  const handleSavePermissions = async () => {
    try {
      await updateRolePermissions({
        id: roleId!,
        permissions: selectedPermissions
      }).unwrap();
      
      message.success('Permissions updated successfully');
    } catch (error: any) {
      console.error('Failed to update permissions:', error);
      message.error(error?.data?.message || 'Failed to update permissions');
    }
  };

  // Create matrix data for table display
  const createPermissionMatrix = () => {
    const resources = new Set<string>();
    const actions = new Set<string>();
    
    // Collect all unique resources and actions
    Object.values(categorizedPermissions).flat().forEach((permission: Permission) => {
      resources.add(permission.resource || 'General');
      actions.add(permission.action || 'access');
    });

    const resourceArray = Array.from(resources);
    const actionArray = Array.from(actions);

    // Create matrix data
    return resourceArray.map(resource => {
      const row: any = { resource };
      actionArray.forEach(action => {
        // Find permission for this resource-action combination
        const permission = Object.values(categorizedPermissions)
          .flat()
          .find((p: Permission) => 
            (p.resource || 'General') === resource && 
            (p.action || 'access') === action
          );
        
        row[action] = permission ? {
          id: permission.id,
          name: permission.name,
          description: permission.description,
          selected: selectedPermissions.includes(permission.id)
        } : null;
      });
      return row;
    });
  };

  const matrixData = createPermissionMatrix();
  const allActions = new Set<string>();
  Object.values(categorizedPermissions).flat().forEach((p: Permission) => {
    allActions.add(p.action || 'access');
  });
  const actionColumns = Array.from(allActions);

  const columns = [
    {
      title: 'Resource',
      dataIndex: 'resource',
      key: 'resource',
      fixed: 'left' as const,
      width: 150,
      render: (text: string) => <strong>{text}</strong>
    },
    ...actionColumns.map(action => ({
      title: action.charAt(0).toUpperCase() + action.slice(1),
      dataIndex: action,
      key: action,
      width: 120,
      align: 'center' as const,
      render: (permission: any) => {
        if (!permission) return <span style={{ color: '#ccc' }}>-</span>;
        
        return (
          <Switch
            checked={permission.selected}
            onChange={(checked) => handlePermissionChange(permission.id, checked)}
            disabled={role.name === 'ADMIN'}
            size="small"
          />
        );
      }
    }))
  ];

  const calculatePermissionStats = () => {
    const totalPermissions = Object.values(categorizedPermissions).flat().length;
    const selectedCount = selectedPermissions.length;
    const percentage = totalPermissions > 0 ? Math.round((selectedCount / totalPermissions) * 100) : 0;
    return { totalPermissions, selectedCount, percentage };
  };

  const stats = calculatePermissionStats();

  return (
    <PermissionGuard role="ADMIN">
      <div style={{ padding: '24px 32px', background: '#f5f5f5', minHeight: '100vh' }}>
        {/* Enhanced Header */}
        <Card 
          style={{ 
            marginBottom: 24, 
            borderRadius: 12,
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}
          bodyStyle={{ padding: '24px 32px' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ flex: 1 }}>
              <Space size={16} style={{ marginBottom: 16 }}>
                <Button 
                  icon={<ArrowLeftOutlined />} 
                  onClick={() => navigate('/admin/roles')}
                  type="text"
                >
                  Back to Roles
                </Button>
              </Space>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12 }}>
                <Avatar 
                  size={48} 
                  style={{ backgroundColor: '#1890ff' }}
                  icon={<SecurityScanOutlined />}
                />
                <div>
                  <Title level={2} style={{ margin: 0, color: '#1f1f1f' }}>
                    {role.name} Role
                  </Title>
                  <Text type="secondary" style={{ fontSize: 16 }}>
                    {role.description || 'No description available'}
                  </Text>
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
                <div>
                  <Text strong style={{ color: '#1890ff', fontSize: 24 }}>
                    {stats.selectedCount}
                  </Text>
                  <Text type="secondary" style={{ marginLeft: 4 }}>/ {stats.totalPermissions} permissions</Text>
                </div>
                <Progress 
                  percent={stats.percentage} 
                  size="small" 
                  style={{ width: 200 }}
                  strokeColor={{
                    '0%': '#108ee9',
                    '100%': '#87d068',
                  }}
                />
                <Badge 
                  count={`${stats.percentage}%`} 
                  style={{ backgroundColor: stats.percentage > 50 ? '#52c41a' : '#faad14' }}
                />
              </div>
            </div>
            
            <Button 
              type="primary" 
              icon={<SaveOutlined />}
              loading={updating}
              onClick={handleSavePermissions}
              disabled={role.name === 'ADMIN'}
              size="large"
              style={{ 
                borderRadius: 8,
                height: 48,
                paddingLeft: 24,
                paddingRight: 24,
                fontSize: 16
              }}
            >
              Save Changes
            </Button>
          </div>
        </Card>

        {role.name === 'ADMIN' && (
          <Card 
            style={{ 
              marginBottom: 24, 
              borderColor: '#faad14',
              borderRadius: 12,
              background: 'linear-gradient(135deg, #fff7e6 0%, #fff2d3 100%)'
            }}
            bodyStyle={{ padding: '16px 24px' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <CheckCircleOutlined style={{ color: '#faad14', fontSize: 20 }} />
              <Text strong style={{ color: '#d48806' }}>
                System Role - Permissions are locked and cannot be modified
              </Text>
            </div>
          </Card>
        )}

        <Tabs
          defaultActiveKey="matrix"
          size="large"
          style={{ background: 'white', borderRadius: 12, padding: '0 24px' }}
          items={[
            {
              key: 'matrix',
              label: (
                <span style={{ fontSize: 16, fontWeight: 500 }}>
                  <SecurityScanOutlined style={{ marginRight: 8 }} />
                  Permission Matrix
                </span>
              ),
              children: (
                <div style={{ padding: '24px 0' }}>
                  <Table
                    columns={columns}
                    dataSource={matrixData}
                    rowKey="resource"
                    pagination={false}
                    scroll={{ x: 'max-content' }}
                    size="middle"
                    bordered
                    style={{ 
                      borderRadius: 8,
                      overflow: 'hidden'
                    }}
                  />
                </div>
              )
            },
            {
              key: 'categories',
              label: (
                <span style={{ fontSize: 16, fontWeight: 500 }}>
                  <UserOutlined style={{ marginRight: 8 }} />
                  By Categories
                </span>
              ),
              children: (
                <div style={{ padding: '24px 0' }}>
                  {Object.entries(categories).map(([categoryKey, categoryName]) => {
                    const categoryPermissions = categorizedPermissions[categoryKey] || [];
                    const categorySelected = categoryPermissions.filter((p: Permission) => 
                      selectedPermissions.includes(p.id)
                    ).length;

                    return (
                      <Card 
                        key={categoryKey} 
                        style={{ 
                          marginBottom: 20,
                          borderRadius: 12,
                          border: '1px solid #f0f0f0',
                          boxShadow: '0 1px 4px rgba(0,0,0,0.05)'
                        }}
                        title={
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: 16, fontWeight: 600, color: '#1f1f1f' }}>
                              {categoryName as string}
                            </span>
                            <Badge 
                              count={`${categorySelected}/${categoryPermissions.length}`}
                              style={{ 
                                backgroundColor: categorySelected === categoryPermissions.length ? '#52c41a' : '#1890ff'
                              }}
                            />
                          </div>
                        }
                        bodyStyle={{ padding: '20px 24px' }}
                      >
                        <Row gutter={[20, 16]}>
                          {categoryPermissions.map((permission: Permission) => (
                            <Col span={24} key={permission.id}>
                              <div style={{ 
                                display: 'flex', 
                                alignItems: 'flex-start', 
                                gap: 16,
                                padding: '12px 16px',
                                background: selectedPermissions.includes(permission.id) ? '#f6ffed' : '#fafafa',
                                borderRadius: 8,
                                border: selectedPermissions.includes(permission.id) ? '1px solid #b7eb8f' : '1px solid #f0f0f0',
                                transition: 'all 0.3s ease'
                              }}>
                                <Switch
                                  checked={selectedPermissions.includes(permission.id)}
                                  onChange={(checked) => handlePermissionChange(permission.id, checked)}
                                  disabled={role.name === 'ADMIN'}
                                />
                                <div style={{ flex: 1 }}>
                                  <div style={{ 
                                    fontWeight: 600, 
                                    fontSize: 15,
                                    color: '#1f1f1f',
                                    marginBottom: 4
                                  }}>
                                    {permission.name}
                                  </div>
                                  <div style={{ 
                                    fontSize: 13, 
                                    color: '#666',
                                    lineHeight: 1.4
                                  }}>
                                    {permission.description}
                                  </div>
                                </div>
                              </div>
                            </Col>
                          ))}
                        </Row>
                        
                        {categoryPermissions.length === 0 && (
                          <div style={{ 
                            textAlign: 'center', 
                            padding: '40px 20px',
                            color: '#999'
                          }}>
                            <Text type="secondary">No permissions available in this category</Text>
                          </div>
                        )}
                      </Card>
                    );
                  })}

                  {Object.keys(categories).length === 0 && (
                    <div style={{ 
                      textAlign: 'center', 
                      padding: '60px 20px',
                      background: '#fafafa',
                      borderRadius: 12
                    }}>
                      <SecurityScanOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 16 }} />
                      <div>
                        <Text type="secondary" style={{ fontSize: 16 }}>No permission categories available</Text>
                      </div>
                    </div>
                  )}
                </div>
              )
            }
          ]}
        />
      </div>
    </PermissionGuard>
  );
};

export default RolePermissionsPage;
