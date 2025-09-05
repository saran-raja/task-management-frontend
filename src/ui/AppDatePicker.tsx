import React from 'react';
import { DatePicker, DatePickerProps } from 'antd';

const AppDatePicker: React.FC<DatePickerProps> = (props) => {
  return <DatePicker {...props} />;
};

export default AppDatePicker;
