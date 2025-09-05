import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Card, 
  Checkbox, 
  Button, 
  Spin, 
  message, 
  Divider, 
  Typography, 
  Space,
  Tag,
  Row,
  Col
} from 'antd';
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons';
import { 
  useGetRoleByIdQuery, 
  useGetAllPermissionsQuery, 
  useUpdateRolePermissionsMutation,
  Permission 
} from '../../services/api/rolesApi';
import PermissionGuard from '../../components/common/PermissionGuard';

const { Title, Text } = Typography;

const RoleDetailPage: React.FC = () => {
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
    if (role && role.permissions && Array.isArray(role.permissions)) {
      setSelectedPermissions(role.permissions.map((p: Permission) => p.id).filter(Boolean));
    }
  }, [role]);

  if (roleLoading || permissionsLoading) {
    return (
      <div style={{ padding: 24, textAlign: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!role || !roleId) {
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

  const handleSelectAllCategory = (categoryKey: string, checked: boolean) => {
    const categoryPermissions = categorizedPermissions[categoryKey] || [];
    if (!Array.isArray(categoryPermissions)) return;
    
    const categoryPermissionIds = categoryPermissions
      .filter(p => p && p.id)
      .map(p => p.id);
    
    setSelectedPermissions(prev => {
      if (checked) {
        // Add all category permissions that aren't already selected
        const newPermissions = categoryPermissionIds.filter(id => !prev.includes(id));
        return [...prev, ...newPermissions];
      } else {
        // Remove all category permissions
        return prev.filter(id => !categoryPermissionIds.includes(id));
      }
    });
  };

  const handleSavePermissions = async () => {
    try {
      await updateRolePermissions({
        id: roleId!,
        permissions: selectedPermissions
      }).unwrap();
      message.success('Permissions updated successfully');
    } catch (error) {
      message.error('Failed to update permissions');
    }
  };

  const isCategoryFullySelected = (categoryKey: string) => {
    const categoryPermissions = categorizedPermissions[categoryKey] || [];
    if (!Array.isArray(categoryPermissions) || categoryPermissions.length === 0) return false;
    
    return categoryPermissions
      .filter(p => p && p.id)
      .every(p => selectedPermissions.includes(p.id));
  };

  const isCategoryPartiallySelected = (categoryKey: string) => {
    const categoryPermissions = categorizedPermissions[categoryKey] || [];
    if (!Array.isArray(categoryPermissions) || categoryPermissions.length === 0) return false;
    
    const validPermissions = categoryPermissions.filter(p => p && p.id);
    return validPermissions.some(p => selectedPermissions.includes(p.id)) &&
           !validPermissions.every(p => selectedPermissions.includes(p.id));
  };

  return (
    <PermissionGuard role="ADMIN">
      <div style={{ padding: 24 }}>
        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <Space>
            <Button 
              icon={<ArrowLeftOutlined />} 
              onClick={() => navigate('/admin/roles')}
            >
              Back to Roles
            </Button>
          </Space>
        
        <div style={{ marginTop: 16 }}>
          <Title level={2}>
            {role?.name || 'Unknown Role'}
            {role?.isSystemRole && (
              <Tag color="blue" style={{ marginLeft: 12 }}>System Role</Tag>
            )}
          </Title>
          <Text type="secondary">{role?.description || 'No description available'}</Text>
        </div>
      </div>

      {/* Role Info */}
      <Row gutter={24} style={{ marginBottom: 24 }}>
        <Col span={8}>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <Title level={4} style={{ margin: 0 }}>
                {selectedPermissions.length}
              </Title>
              <Text type="secondary">Assigned Permissions</Text>
            </div>
          </Card>
        </Col>
        <Col span={8}>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <Title level={4} style={{ margin: 0 }}>
                {Object.keys(categories).length}
              </Title>
              <Text type="secondary">Permission Categories</Text>
            </div>
          </Card>
        </Col>
        <Col span={8}>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <Tag color={role?.status === 'active' ? 'green' : 'red'}>
                {(role?.status || 'inactive').toUpperCase()}
              </Tag>
              <div>
                <Text type="secondary">Status</Text>
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Permissions Matrix */}
      <Card 
        title="Permissions Matrix" 
        extra={
          <Button 
            type="primary" 
            icon={<SaveOutlined />}
            loading={updating}
            onClick={handleSavePermissions}
            disabled={role?.isSystemRole}
          >
            Save Changes
          </Button>
        }
      >
        {role?.isSystemRole && (
          <div style={{ marginBottom: 16 }}>
            <Text type="warning">
              This is a system role. Permissions cannot be modified.
            </Text>
          </div>
        )}

        {Object.entries(categories).map(([categoryKey, categoryName]) => {
          const categoryPermissions = categorizedPermissions[categoryKey] || [];
          if (!Array.isArray(categoryPermissions)) return null;
          
          const isFullySelected = isCategoryFullySelected(categoryKey);
          const isPartiallySelected = isCategoryPartiallySelected(categoryKey);

          return (
            <Card 
              key={categoryKey} 
              type="inner" 
              size="small"
              style={{ marginBottom: 16 }}
              title={
                <Checkbox
                  checked={isFullySelected}
                  indeterminate={isPartiallySelected}
                  onChange={(e) => handleSelectAllCategory(categoryKey, e.target.checked)}
                  disabled={role?.isSystemRole}
                >
                  <strong>{String(categoryName)}</strong>
                </Checkbox>
              }
            >
              <Row gutter={[16, 8]}>
                {categoryPermissions
                  .filter((permission: Permission) => permission && permission.id)
                  .map((permission: Permission) => (
                    <Col span={12} key={permission.id}>
                      <Checkbox
                        checked={selectedPermissions.includes(permission.id)}
                        onChange={(e) => handlePermissionChange(permission.id, e.target.checked)}
                        disabled={role?.isSystemRole}
                      >
                        <div>
                          <div style={{ fontWeight: 500 }}>{permission.name || 'Unknown Permission'}</div>
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            {permission.description || 'No description'}
                          </div>
                        </div>
                      </Checkbox>
                    </Col>
                  ))}
              </Row>
              
              {categoryPermissions.filter(p => p && p.id).length === 0 && (
                <Text type="secondary">No permissions available in this category</Text>
              )}
            </Card>
          );
        }).filter(Boolean)}

        {Object.keys(categories).length === 0 && (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Text type="secondary">No permission categories available</Text>
          </div>
        )}
      </Card>
      </div>
    </PermissionGuard>
  );
};

export default RoleDetailPage;
