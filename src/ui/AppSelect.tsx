import React from 'react';
import { Select, SelectProps } from 'antd';

const AppSelect = <T extends unknown = any>(props: SelectProps<T>) => {
  return <Select {...props} />;
};

export default AppSelect;
