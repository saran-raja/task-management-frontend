import React from 'react';
import { Card } from 'antd';
import { Bar } from '@ant-design/charts';

interface PersonalProductivityChartProps {
  data: Array<{ week: string; completed: number; created: number }>;
}

const PersonalProductivityChart: React.FC<PersonalProductivityChartProps> = ({ data }) => {
  // Generate mock data if no data provided or data is empty
  const mockData = [
    { week: 'Week 1', completed: 8, created: 12 },
    { week: 'Week 2', completed: 6, created: 10 },
    { week: 'Week 3', completed: 10, created: 8 },
    { week: 'Week 4', completed: 12, created: 15 },
  ];

  const chartData = data && data.length > 0 ? data : mockData;

  // Transform data for grouped bar chart
  const transformedData = [
    ...chartData.map(item => ({ week: item.week, value: item.completed, type: 'Completed' })),
    ...chartData.map(item => ({ week: item.week, value: item.created, type: 'Created' })),
  ];

  const config = {
    data: transformedData,
    xField: 'week',
    yField: 'value',
    seriesField: 'type',
    isGroup: true,
    legend: { 
      position: 'top-right' as const,
      itemName: {
        style: {
          fill: '#666',
          fontSize: 12,
        }
      }
    },
    color: ['#52c41a', '#1890ff'],
    columnStyle: {
      radius: [2, 2, 0, 0],
    },
    tooltip: {
      showMarkers: false,
      shared: true,
    },
    responsive: true,
    height: 280,
    autoFit: true,
    animation: {
      appear: {
        animation: 'scale-in-y',
        duration: 800,
      },
    },
  };

  return (
    <Card 
      title="Personal Productivity (Weekly)"
      style={{ height: '100%', borderRadius: '8px' }}
      bodyStyle={{ padding: '16px' }}
    >
      <Bar {...config} />
    </Card>
  );
};

export default PersonalProductivityChart;
