import React from 'react';
import { Skeleton, SkeletonProps } from 'antd';

const AppSkeleton: React.FC<SkeletonProps> = (props) => {
  return <Skeleton {...props} />;
};

export default AppSkeleton;
