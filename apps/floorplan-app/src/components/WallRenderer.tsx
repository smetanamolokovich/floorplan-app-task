import React from 'react';
import { Group, Line, Circle } from 'react-konva';
import { Wall, Point } from '../types';

interface WallRendererProps {
  walls: Wall[];
  selectedId: string | null;
  currentWall: Point | null;
  isDrawing: boolean;
  onWallClick: (wallId: string) => void;
}

export const WallRenderer: React.FC<WallRendererProps> = ({
  walls,
  selectedId,
  currentWall,
  isDrawing,
  onWallClick,
}) => {
  return (
    <>
      {/* Walls */}
      {walls.map((wall) => (
        <Group key={wall.id}>
          <Line
            points={[wall.start.x, wall.start.y, wall.end.x, wall.end.y]}
            stroke={selectedId === wall.id ? '#007acc' : '#333'}
            strokeWidth={
              selectedId === wall.id ? wall.thickness + 2 : wall.thickness
            }
            lineCap="round"
            onClick={() => onWallClick(wall.id)}
          />
          {/* Wall endpoint indicators */}
          <Circle
            x={wall.start.x}
            y={wall.start.y}
            radius={5}
            fill={selectedId === wall.id ? '#007acc' : '#666'}
          />
          <Circle
            x={wall.end.x}
            y={wall.end.y}
            radius={5}
            fill={selectedId === wall.id ? '#007acc' : '#666'}
          />
        </Group>
      ))}

      {/* Current wall being drawn */}
      {isDrawing && currentWall && (
        <Circle x={currentWall.x} y={currentWall.y} radius={5} fill="#007acc" />
      )}
    </>
  );
};
