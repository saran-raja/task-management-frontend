import { useEffect, useRef, useState } from 'react';
import { message as antdMessage } from 'antd';

interface WebSocketMessage {
  type: string;
  data: any;
  timestamp: string;
}

interface UseWebSocketOptions {
  onMessage?: (message: WebSocketMessage) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Event) => void;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
}

export const useWebSocket = (url: string, options: UseWebSocketOptions = {}) => {
  const {
    onMessage,
    onConnect,
    onDisconnect,
    onError,
    reconnectInterval = 3000,
    maxReconnectAttempts = 5
  } = options;

  const [isConnected, setIsConnected] = useState(false);
  const [reconnectAttempts, setReconnectAttempts] = useState(0);
  const websocketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const connect = () => {
    try {
      const token = localStorage.getItem('token');
      const wsUrl = `${url}?token=${token}`;
      
      websocketRef.current = new WebSocket(wsUrl);

      websocketRef.current.onopen = () => {
        setIsConnected(true);
        setReconnectAttempts(0);
        onConnect?.();
      };

      websocketRef.current.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          onMessage?.(message);
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };

      websocketRef.current.onclose = () => {
        setIsConnected(false);
        onDisconnect?.();
        
        // Attempt to reconnect
        if (reconnectAttempts < maxReconnectAttempts) {
          reconnectTimeoutRef.current = setTimeout(() => {
            setReconnectAttempts(prev => prev + 1);
            connect();
          }, reconnectInterval);
        }
      };

      websocketRef.current.onerror = (error) => {
        console.error('WebSocket error:', error);
        onError?.(error);
      };

    } catch (error) {
      console.error('Failed to connect to WebSocket:', error);
    }
  };

  const disconnect = () => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    
    if (websocketRef.current) {
      websocketRef.current.close();
      websocketRef.current = null;
    }
    
    setIsConnected(false);
  };

  const sendMessage = (message: any) => {
    if (websocketRef.current && isConnected) {
      websocketRef.current.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket is not connected');
    }
  };

  useEffect(() => {
    connect();
    
    return () => {
      disconnect();
    };
  }, [url]);

  return {
    isConnected,
    sendMessage,
    disconnect,
    reconnect: connect
  };
};

// Real-time time tracking hook
export const useTimeTrackingWebSocket = () => {
  const wsUrl = `${import.meta.env.VITE_WS_URL || 'ws://localhost:8080'}/ws/time-tracking`;
  
  const [currentSession, setCurrentSession] = useState<any>(null);
  const [recentSessions, setRecentSessions] = useState<any[]>([]);

  const { isConnected, sendMessage } = useWebSocket(wsUrl, {
    onMessage: (message) => {
      switch (message.type) {
        case 'SESSION_STARTED':
          setCurrentSession(message.data);
          antdMessage.success('Timer started successfully');
          break;
        case 'SESSION_STOPPED':
          setCurrentSession(null);
          setRecentSessions(prev => [message.data, ...prev.slice(0, 9)]);
          antdMessage.success('Timer stopped successfully');
          break;
        case 'SESSION_PAUSED':
          setCurrentSession(message.data);
          antdMessage.info('Timer paused');
          break;
        case 'SESSION_RESUMED':
          setCurrentSession(message.data);
          antdMessage.success('Timer resumed');
          break;
        case 'SESSION_UPDATE':
          setCurrentSession(message.data);
          break;
        case 'RECENT_SESSIONS':
          setRecentSessions(message.data);
          break;
        default:
          console.log('Unknown message type:', message.type);
      }
    },
    onConnect: () => {
      console.log('Connected to time tracking WebSocket');
      // Request current session and recent sessions
      sendMessage({ type: 'GET_CURRENT_SESSION' });
      sendMessage({ type: 'GET_RECENT_SESSIONS', data: { limit: 10 } });
    },
    onDisconnect: () => {
      console.log('Disconnected from time tracking WebSocket');
    }
  });

  return {
    isConnected,
    currentSession,
    recentSessions,
    sendMessage
  };
};
