import React from 'react';
import { Card, CardProps } from 'antd';

const AppCard: React.FC<CardProps> = (props) => {
  return <Card {...props} />;
};

export default AppCard;
