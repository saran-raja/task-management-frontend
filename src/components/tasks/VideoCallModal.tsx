import React from 'react';
import { Modal } from 'antd';
// @ts-ignore
import Jitsi from 'react-jitsi';

interface VideoCallModalProps {
  visible: boolean;
  roomName: string;
  onClose: () => void;
}

const VideoCallModal: React.FC<VideoCallModalProps> = ({ visible, roomName, onClose }) => {
  return (
    <Modal
      open={visible}
      onCancel={onClose}
      footer={null}
      width={900}
      bodyStyle={{ height: 600, padding: 0 }}
      destroyOnClose
    >
      <Jitsi
        roomName={roomName}
        displayName="Kanban User"
        containerStyle={{ width: '100%', height: '100%' }}
        config={{ prejoinPageEnabled: false }}
        interfaceConfig={{ filmStripOnly: false }}
      />
    </Modal>
  );
};

export default VideoCallModal;
