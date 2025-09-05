import React, { Suspense } from 'react';
import { Card, Typography, Spin, Alert } from 'antd';
import { ErrorBoundary } from 'react-error-boundary';
import PermissionGuard from '../../components/common/PermissionGuard';

// Lazy load the UserListPage component
const UserListPage = React.lazy(() => import('./UserListPage'));

const { Title } = Typography;

// Fallback component for loading state
const Loader = () => (
  <div style={{ textAlign: 'center', padding: '50px' }}>
    <Spin size="large">
      <div style={{ padding: '20px' }}>Loading users...</div>
    </Spin>
  </div>
);

// Fallback component for error state
const ErrorFallback = ({ error, resetErrorBoundary }: { error: Error; resetErrorBoundary: () => void }) => (
  <div style={{ padding: '24px' }}>
    <Alert
      message="Error loading users"
      description={error.message || 'An error occurred while loading the user list.'}
      type="error"
      showIcon
      action={
        <button onClick={resetErrorBoundary} style={{ marginTop: '10px' }}>
          Try Again
        </button>
      }
    />
  </div>
);

const UsersPage: React.FC = () => {
  return (
    <PermissionGuard role="ADMIN">
      <div className="users-page">
        <Title level={2} style={{ marginBottom: '24px', padding: '0 24px' }}>User Management</Title>
        <Card style={{ margin: 0 }}>
          <ErrorBoundary
            FallbackComponent={ErrorFallback}
            onReset={() => window.location.reload()}
          >
            <Suspense fallback={<Loader />}>
              <UserListPage />
            </Suspense>
          </ErrorBoundary>
        </Card>
      </div>
    </PermissionGuard>
  );
};

export default UsersPage;
