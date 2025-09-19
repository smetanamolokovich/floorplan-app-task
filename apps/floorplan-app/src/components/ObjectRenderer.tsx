import React from 'react';
import { Group, Rect, Text } from 'react-konva';
import { FloorplanObject, Point } from '../types';

interface ObjectRendererProps {
  objects: FloorplanObject[];
  selectedId: string | null;
  tool: string;
  onObjectClick: (objectId: string) => void;
  onObjectDragEnd: (objectId: string, newPos: Point) => void;
}

export const ObjectRenderer: React.FC<ObjectRendererProps> = ({
  objects,
  selectedId,
  tool,
  onObjectClick,
  onObjectDragEnd,
}) => {
  const getObjectColor = (type: string) => {
    switch (type) {
      case 'door':
        return '#8B4513';
      case 'window':
        return '#87CEEB';
      default:
        return '#DEB887';
    }
  };

  return (
    <>
      {objects.map((obj) => (
        <Group
          key={obj.id}
          x={obj.position.x}
          y={obj.position.y}
          rotation={obj.rotation}
          draggable={tool === 'select'}
          onDragEnd={(e) => {
            const newPos = { x: e.target.x(), y: e.target.y() };
            onObjectDragEnd(obj.id, newPos);
          }}
          onClick={() => onObjectClick(obj.id)}
        >
          <Rect
            width={obj.width}
            height={obj.height}
            fill={getObjectColor(obj.type)}
            stroke={selectedId === obj.id ? '#007acc' : '#333'}
            strokeWidth={selectedId === obj.id ? 3 : 1}
          />
          <Text
            text={obj.name}
            fontSize={12}
            fill="#000"
            x={5}
            y={obj.height / 2 - 6}
          />
        </Group>
      ))}
    </>
  );
};
