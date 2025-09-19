import { Point, Wall } from '../types';

export const calculatePolygonArea = (points: Point[]): number => {
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length;
    area += points[i].x * points[j].y;
    area -= points[j].x * points[i].y;
  }
  return Math.abs(area) / 2;
};

export const calculatePolygonCenter = (points: Point[]): Point => {
  const sumX = points.reduce((sum, point) => sum + point.x, 0);
  const sumY = points.reduce((sum, point) => sum + point.y, 0);
  return {
    x: sumX / points.length,
    y: sumY / points.length,
  };
};

export const calculatePolygonPerimeter = (points: Point[]): number => {
  let perimeter = 0;
  for (let i = 0; i < points.length; i++) {
    const current = points[i];
    const next = points[(i + 1) % points.length];
    perimeter += Math.sqrt(
      Math.pow(next.x - current.x, 2) + Math.pow(next.y - current.y, 2)
    );
  }
  return perimeter;
};

export const isPointInPolygon = (point: Point, polygon: Point[]): boolean => {
  let inside = false;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    if (
      polygon[i].y > point.y !== polygon[j].y > point.y &&
      point.x <
        ((polygon[j].x - polygon[i].x) * (point.y - polygon[i].y)) /
          (polygon[j].y - polygon[i].y) +
          polygon[i].x
    ) {
      inside = !inside;
    }
  }

  return inside;
};

export const findSmallestEnclosingRoom = (
  clickPoint: Point,
  wallList: Wall[]
): Point[] | null => {
  let nearestTop = Infinity;
  let nearestBottom = -Infinity;
  let nearestLeft = -Infinity;
  let nearestRight = Infinity;

  for (const wall of wallList) {
    const isHorizontal =
      Math.abs(wall.start.y - wall.end.y) < Math.abs(wall.start.x - wall.end.x);

    if (isHorizontal) {
      const wallY = (wall.start.y + wall.end.y) / 2;
      const wallMinX = Math.min(wall.start.x, wall.end.x);
      const wallMaxX = Math.max(wall.start.x, wall.end.x);

      if (wallMinX <= clickPoint.x && wallMaxX >= clickPoint.x) {
        if (wallY >= clickPoint.y && wallY < nearestTop) {
          nearestTop = wallY;
        }
        if (wallY <= clickPoint.y && wallY > nearestBottom) {
          nearestBottom = wallY;
        }
      }
    } else {
      const wallX = (wall.start.x + wall.end.x) / 2;
      const wallMinY = Math.min(wall.start.y, wall.end.y);
      const wallMaxY = Math.max(wall.start.y, wall.end.y);

      if (wallMinY <= clickPoint.y && wallMaxY >= clickPoint.y) {
        if (wallX >= clickPoint.x && wallX < nearestRight) {
          nearestRight = wallX;
        }
        if (wallX <= clickPoint.x && wallX > nearestLeft) {
          nearestLeft = wallX;
        }
      }
    }
  }

  if (
    nearestTop !== Infinity &&
    nearestBottom !== -Infinity &&
    nearestLeft !== -Infinity &&
    nearestRight !== Infinity
  ) {
    const padding = 10;
    const roomLeft = nearestLeft + padding;
    const roomRight = nearestRight - padding;
    const roomTop = nearestBottom + padding;
    const roomBottom = nearestTop - padding;

    if (roomRight > roomLeft + 40 && roomBottom > roomTop + 40) {
      return [
        { x: roomLeft, y: roomTop },
        { x: roomRight, y: roomTop },
        { x: roomRight, y: roomBottom },
        { x: roomLeft, y: roomBottom },
      ];
    }
  }

  return null;
};

export const checkWallCoverage = (
  walls: Wall[],
  x1: number,
  x2: number,
  y1: number,
  y2: number,
  tolerance: number,
  isHorizontal: boolean
): boolean => {
  const relevantWalls = walls.filter((wall) => {
    if (isHorizontal) {
      return (
        Math.abs(wall.start.y - y1) < tolerance &&
        Math.abs(wall.end.y - y1) < tolerance
      );
    } else {
      return (
        Math.abs(wall.start.x - x1) < tolerance &&
        Math.abs(wall.end.x - x1) < tolerance
      );
    }
  });

  if (relevantWalls.length === 0) return false;

  let totalCoverage = 0;
  const targetLength = isHorizontal ? Math.abs(x2 - x1) : Math.abs(y2 - y1);

  relevantWalls.forEach((wall) => {
    if (isHorizontal) {
      const wallStart = Math.min(wall.start.x, wall.end.x);
      const wallEnd = Math.max(wall.start.x, wall.end.x);
      const overlapStart = Math.max(wallStart, Math.min(x1, x2));
      const overlapEnd = Math.min(wallEnd, Math.max(x1, x2));
      if (overlapEnd > overlapStart) {
        totalCoverage += overlapEnd - overlapStart;
      }
    } else {
      const wallStart = Math.min(wall.start.y, wall.end.y);
      const wallEnd = Math.max(wall.start.y, wall.end.y);
      const overlapStart = Math.max(wallStart, Math.min(y1, y2));
      const overlapEnd = Math.min(wallEnd, Math.max(y1, y2));
      if (overlapEnd > overlapStart) {
        totalCoverage += overlapEnd - overlapStart;
      }
    }
  });

  return totalCoverage >= targetLength * 0.8;
};
