import React from 'react';
import { Button, ButtonProps } from 'antd';

const AppButton: React.FC<ButtonProps> = (props) => {
  return <Button {...props} />;
};

export default AppButton;
