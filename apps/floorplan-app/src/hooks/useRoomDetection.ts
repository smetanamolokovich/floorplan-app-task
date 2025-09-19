import { useCallback } from 'react';
import { Point, Wall, Room } from '../types';
import {
  findRoomAtPosition,
  detectRoomsFromWalls,
} from '../utils/roomDetection';

interface UseRoomDetectionProps {
  walls: Wall[];
  rooms: Room[];
  setRooms: (setter: (prev: Room[]) => Room[]) => void;
}

export const useRoomDetection = ({
  walls,
  rooms,
  setRooms,
}: UseRoomDetectionProps) => {
  // Manual room detection for all rooms
  const handleRoomDetection = useCallback(() => {
    if (walls.length < 3) {
      alert('Need at least 3 walls to detect rooms. Draw some walls first!');
      return;
    }

    // Clear existing rooms first
    setRooms(() => []);

    // Enhanced room detection algorithm
    const detectedRooms = detectRoomsFromWalls(walls);
    setRooms(() => detectedRooms);

    // Provide user feedback
    if (detectedRooms.length > 0) {
      if (detectedRooms.length === 1) {
        const room = detectedRooms[0];
        const areaInMeters = Math.round(room.area / 400);
        alert(`Room detected! Area: ${areaInMeters} m²`);
      } else {
        const totalArea = Math.round(
          detectedRooms.reduce((sum, room) => sum + room.area, 0) / 400
        );
        alert(
          `${detectedRooms.length} rooms detected! Total area: ${totalArea} m²`
        );
      }
    } else {
      alert(
        'No enclosed rooms found. Make sure walls form complete rectangles.'
      );
    }
  }, [walls, setRooms]);

  // Room detection at specific position (click-based)
  const handleRoomDetectionAtPosition = useCallback(
    (clickPosition: Point) => {
      if (walls.length < 3) {
        alert('Need at least 3 walls to detect rooms. Draw some walls first!');
        return;
      }

      // Find the room that contains the clicked position
      const roomAtPosition = findRoomAtPosition(clickPosition, walls);

      if (roomAtPosition) {
        // Check if a room already exists at this position
        const existingRoom = rooms.find((room) => {
          // Check if the click position is inside an existing room
          const roomBounds = room.boundary;
          const minX = Math.min(...roomBounds.map((p) => p.x));
          const maxX = Math.max(...roomBounds.map((p) => p.x));
          const minY = Math.min(...roomBounds.map((p) => p.y));
          const maxY = Math.max(...roomBounds.map((p) => p.y));

          return (
            clickPosition.x >= minX &&
            clickPosition.x <= maxX &&
            clickPosition.y >= minY &&
            clickPosition.y <= maxY
          );
        });

        if (existingRoom) {
          alert('Room already exists at this location!');
          return;
        }

        // Add the new room to existing rooms
        setRooms((prevRooms) => [...prevRooms, roomAtPosition]);

        const areaInMeters = Math.round(roomAtPosition.area / 400);
        alert(`Room detected! Area: ${areaInMeters} m²`);
      } else {
        alert('No room found at this location. Click inside an enclosed area.');
      }
    },
    [walls, rooms, setRooms]
  );

  return {
    handleRoomDetection,
    handleRoomDetectionAtPosition,
  };
};
