import React from 'react';
import { Line } from 'react-konva';

interface GridRendererProps {
  width: number;
  height: number;
  showGrid: boolean;
  gridSize?: number;
}

export const GridRenderer: React.FC<GridRendererProps> = ({
  width,
  height,
  showGrid,
  gridSize = 20,
}) => {
  if (!showGrid) return null;

  return (
    <>
      {/* Vertical grid lines */}
      {Array.from({ length: Math.ceil(width / gridSize) }).map((_, i) => (
        <Line
          key={`grid-v-${i}`}
          points={[i * gridSize, 0, i * gridSize, height]}
          stroke="#f0f0f0"
          strokeWidth={1}
        />
      ))}
      {/* Horizontal grid lines */}
      {Array.from({ length: Math.ceil(height / gridSize) }).map((_, i) => (
        <Line
          key={`grid-h-${i}`}
          points={[0, i * gridSize, width, i * gridSize]}
          stroke="#f0f0f0"
          strokeWidth={1}
        />
      ))}
    </>
  );
};
