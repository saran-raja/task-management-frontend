import React from 'react';
import { Spin, SpinProps } from 'antd';

const AppSpin: React.FC<SpinProps> = (props) => {
  return <Spin {...props} />;
};

export default AppSpin;
