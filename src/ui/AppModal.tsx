import React from 'react';
import { Modal, ModalProps } from 'antd';

const AppModal: React.FC<ModalProps> = (props) => {
  return <Modal {...props} />;
};

export default AppModal;
