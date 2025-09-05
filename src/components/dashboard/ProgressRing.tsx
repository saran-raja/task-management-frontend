import React from 'react';
import { Typography, Tooltip } from 'antd';
import styled from 'styled-components';

const { Text } = Typography;

const RingContainer = styled.div<{ size: number }>`
  position: relative;
  width: ${props => props.size}px;
  height: ${props => props.size}px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const RingSvg = styled.svg<{ size: number }>`
  width: ${props => props.size}px;
  height: ${props => props.size}px;
  transform: rotate(-90deg);
  position: absolute;
`;

const RingBackground = styled.circle<{ strokeWidth: number }>`
  fill: none;
  stroke: #f0f0f0;
  stroke-width: ${props => props.strokeWidth};
`;

const RingProgress = styled.circle<{ 
  strokeWidth: number; 
  color: string; 
  dashArray: number; 
  dashOffset: number 
}>`
  fill: none;
  stroke: ${props => props.color};
  stroke-width: ${props => props.strokeWidth};
  stroke-linecap: round;
  stroke-dasharray: ${props => props.dashArray};
  stroke-dashoffset: ${props => props.dashOffset};
  transition: stroke-dashoffset 0.6s ease-in-out;
`;

const RingContent = styled.div`
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  z-index: 1;
`;

const PercentageText = styled.div<{ size: number }>`
  font-size: ${props => props.size > 80 ? '18px' : '14px'};
  font-weight: 600;
  color: #2c3e50;
  line-height: 1;
`;

const LabelText = styled.div<{ size: number }>`
  font-size: ${props => props.size > 80 ? '12px' : '10px'};
  color: #8c8c8c;
  margin-top: 2px;
  line-height: 1;
`;

interface ProgressRingProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
  showPercentage?: boolean;
  tooltip?: string;
  animated?: boolean;
}

const ProgressRing: React.FC<ProgressRingProps> = ({
  percentage,
  size = 100,
  strokeWidth = 8,
  color = '#1890ff',
  label,
  showPercentage = true,
  tooltip,
  animated = true
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const getColorByPercentage = (percent: number) => {
    if (percent >= 90) return '#52c41a'; // Green
    if (percent >= 70) return '#1890ff'; // Blue
    if (percent >= 50) return '#faad14'; // Orange
    return '#ff4d4f'; // Red
  };

  const ringColor = color === 'auto' ? getColorByPercentage(percentage) : color;

  const ringElement = (
    <RingContainer size={size}>
      <RingSvg size={size}>
        <RingBackground
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
        />
        <RingProgress
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          color={ringColor}
          dashArray={circumference}
          dashOffset={animated ? strokeDashoffset : 0}
        />
      </RingSvg>
      <RingContent>
        {showPercentage && (
          <PercentageText size={size}>
            {Math.round(percentage)}%
          </PercentageText>
        )}
        {label && (
          <LabelText size={size}>
            {label}
          </LabelText>
        )}
      </RingContent>
    </RingContainer>
  );

  return tooltip ? (
    <Tooltip title={tooltip}>
      {ringElement}
    </Tooltip>
  ) : ringElement;
};

export default ProgressRing;
