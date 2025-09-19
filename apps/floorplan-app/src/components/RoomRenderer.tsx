import React from 'react';
import { Group, Line, Text } from 'react-konva';
import { Room } from '../types';

interface RoomRendererProps {
  rooms: Room[];
  selectedId: string | null;
  onRoomClick: (roomId: string) => void;
}

export const RoomRenderer: React.FC<RoomRendererProps> = ({
  rooms,
  selectedId,
  onRoomClick,
}) => {
  return (
    <>
      {rooms.map((room) => (
        <Group key={room.id}>
          {/* Room area polygon */}
          <Line
            points={room.boundary.flatMap((point) => [point.x, point.y])}
            closed={true}
            fill={room.color}
            stroke={selectedId === room.id ? '#007acc' : '#ccc'}
            strokeWidth={selectedId === room.id ? 3 : 1}
            opacity={0.7}
            onClick={() => onRoomClick(room.id)}
          />
          {/* Room label */}
          <Text
            x={room.center.x - (room.name?.length || 0) * 4}
            y={room.center.y - 10}
            text={room.name}
            fontSize={14}
            fill="#333"
            fontFamily="Arial"
            onClick={() => onRoomClick(room.id)}
          />
          {/* Room area display */}
          <Text
            x={room.center.x - 25}
            y={room.center.y + 5}
            text={`${Math.round(room.area / 400)} m²`}
            fontSize={10}
            fill="#666"
            fontFamily="Arial"
            onClick={() => onRoomClick(room.id)}
          />
        </Group>
      ))}
    </>
  );
};
