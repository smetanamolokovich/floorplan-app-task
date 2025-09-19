import { Point, Wall, Room } from '../types';
import {
  calculatePolygonArea,
  calculatePolygonCenter,
  calculatePolygonPerimeter,
  findSmallestEnclosingRoom,
  checkWallCoverage,
} from './geometry';

const generateId = () => Math.random().toString(36).substr(2, 9);

export const findRoomAtPosition = (
  position: Point,
  wallList: Wall[]
): Room | null => {
  const enclosedArea = findSmallestEnclosingRoom(position, wallList);

  if (enclosedArea) {
    const area = calculatePolygonArea(enclosedArea);
    if (area > 2000) {
      const center = calculatePolygonCenter(enclosedArea);

      return {
        id: generateId(),
        name: 'Room',
        boundary: enclosedArea,
        area: area,
        color: 'hsla(220, 50%, 80%, 0.3)',
        center: center,
        detected: true,
      };
    }
  }

  return null;
};

export const findRectangularRooms = (wallList: Wall[]): Point[][] => {
  const rooms: Point[][] = [];

  const horizontalWalls = wallList.filter(
    (wall) => Math.abs(wall.start.y - wall.end.y) < 10 // Nearly horizontal
  );
  const verticalWalls = wallList.filter(
    (wall) => Math.abs(wall.start.x - wall.end.x) < 10 // Nearly vertical
  );

  horizontalWalls.sort((a, b) => a.start.y - b.start.y);
  verticalWalls.sort((a, b) => a.start.x - b.start.x);

  for (let i = 0; i < horizontalWalls.length - 1; i++) {
    for (let j = i + 1; j < horizontalWalls.length; j++) {
      const topWall = horizontalWalls[i];
      const bottomWall = horizontalWalls[j];

      if (Math.abs(bottomWall.start.y - topWall.start.y) > 60) {
        for (let k = 0; k < verticalWalls.length - 1; k++) {
          for (let l = k + 1; l < verticalWalls.length; l++) {
            const leftWall = verticalWalls[k];
            const rightWall = verticalWalls[l];

            if (Math.abs(rightWall.start.x - leftWall.start.x) > 60) {
              const room = checkForCompleteRectangle(
                topWall,
                bottomWall,
                leftWall,
                rightWall,
                wallList
              );
              if (room) {
                rooms.push(room);
              }
            }
          }
        }
      }
    }
  }

  return rooms;
};

export const checkForCompleteRectangle = (
  topWall: Wall,
  bottomWall: Wall,
  leftWall: Wall,
  rightWall: Wall,
  allWalls: Wall[]
): Point[] | null => {
  const left = Math.min(leftWall.start.x, leftWall.end.x);
  const right = Math.max(rightWall.start.x, rightWall.end.x);
  const top = Math.min(topWall.start.y, topWall.end.y);
  const bottom = Math.max(bottomWall.start.y, bottomWall.end.y);

  const tolerance = 25;

  const hasTopCoverage = checkWallCoverage(
    allWalls,
    left,
    right,
    top,
    top,
    tolerance,
    true
  );
  const hasBottomCoverage = checkWallCoverage(
    allWalls,
    left,
    right,
    bottom,
    bottom,
    tolerance,
    true
  );
  const hasLeftCoverage = checkWallCoverage(
    allWalls,
    left,
    left,
    top,
    bottom,
    tolerance,
    false
  );
  const hasRightCoverage = checkWallCoverage(
    allWalls,
    right,
    right,
    top,
    bottom,
    tolerance,
    false
  );

  if (
    hasTopCoverage &&
    hasBottomCoverage &&
    hasLeftCoverage &&
    hasRightCoverage
  ) {
    const padding = 15;
    return [
      { x: left + padding, y: top + padding },
      { x: right - padding, y: top + padding },
      { x: right - padding, y: bottom - padding },
      { x: left + padding, y: bottom - padding },
    ];
  }

  return null;
};

export const findEnclosedAreas = (wallList: Wall[]): Point[][] => {
  const enclosedAreas: Point[][] = [];

  if (wallList.length < 4) return enclosedAreas;

  const rectangularRooms = findRectangularRooms(wallList);
  return rectangularRooms;
};

export const detectRoomsFromWalls = (wallList: Wall[]): Room[] => {
  if (wallList.length < 3) return [];

  const detectedRooms: Room[] = [];
  const enclosedAreas = findEnclosedAreas(wallList);

  enclosedAreas.forEach((area, index) => {
    const areaSize = calculatePolygonArea(area);
    if (areaSize > 10000) {
      // Minimum room size
      const center = calculatePolygonCenter(area);

      detectedRooms.push({
        id: generateId(),
        name: `Room ${index + 1}`,
        boundary: area,
        area: areaSize,
        color: `hsla(${(index * 120) % 360}, 50%, 80%, 0.3)`, // Different colors for each room
        center: center,
        detected: true,
      });
    }
  });

  return detectedRooms;
};
