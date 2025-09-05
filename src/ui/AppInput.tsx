import React from 'react';
import { Input, InputProps, InputRef } from 'antd';

const AppInput = React.forwardRef<InputRef, InputProps>((props, ref) => {
  return <Input {...props} ref={ref} />;
});

export default AppInput;
export type { InputRef };
