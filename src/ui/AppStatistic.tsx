import React from 'react';
import { Statistic, StatisticProps } from 'antd';

const AppStatistic: React.FC<StatisticProps> = (props) => {
  return <Statistic {...props} />;
};

export default AppStatistic;
