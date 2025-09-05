import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { message, Card, Spin } from 'antd';
import ProjectForm from './components/ProjectForm';
import { useGetProjectByIdQuery } from '../../services/projectService';

const ProjectEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [initialProject, setInitialProject] = useState<any>(null);

  const { data: project, isLoading, isError, error } = useGetProjectByIdQuery(id || '', {
    skip: !id,
  });

  useEffect(() => {
    if (project) {
      setInitialProject(project);
    }
  }, [project]);

  useEffect(() => {
    if (isError && error) {
      const apiError = error as { status?: number; data?: { message?: string } };
      const errorMessage = apiError?.data?.message || 'Failed to load project';
      message.error(errorMessage);
      navigate('/projects');
    }
  }, [isError, error, navigate]);

  if (isLoading) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!initialProject) {
    return null;
  }

  return (
    <Card title={`Edit Project: ${initialProject.name || ''}`} style={{ maxWidth: 600, margin: '32px auto' }}>
      <ProjectForm
        visible={true}
        project={initialProject}
        onCancel={() => navigate(`/projects/${id}`)}
        onSuccess={() => navigate(`/projects/${id}`)}
      />
    </Card>
  );
};

export default ProjectEditPage;
