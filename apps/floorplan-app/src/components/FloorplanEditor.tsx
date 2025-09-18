import React, { useRef, useState, useCallback } from 'react';
import { Stage, Layer, Line, Circle, Text, Group, Rect } from 'react-konva';
import Konva from 'konva';

interface Point {
  x: number;
  y: number;
}

interface Wall {
  id: string;
  start: Point;
  end: Point;
  thickness: number;
  layer?: string;
}

interface FloorplanLayer {
  id: string;
  name: string;
  visible: boolean;
  color: string;
  entities: any[];
}

interface Room {
  id: string;
  name: string;
  boundary: Point[];
  area: number;
  color: string;
  center: Point;
  detected: boolean;
}

interface FloorplanObject {
  id: string;
  type:
    | 'door'
    | 'window'
    | 'furniture'
    | 'socket'
    | 'switch'
    | 'light'
    | 'sensor';
  position: Point;
  rotation: number;
  width: number;
  height: number;
  name: string;
  properties?: Record<string, any>;
}

interface ImportedFloorplan {
  layers: FloorplanLayer[];
  entities: any[];
  bounds: { minX: number; minY: number; maxX: number; maxY: number };
  scale: number;
  units: string;
}

type Tool =
  | 'select'
  | 'wall'
  | 'door'
  | 'window'
  | 'room'
  | 'furniture'
  | 'socket'
  | 'switch'
  | 'light'
  | 'sensor'
  | 'pan';

interface FloorplanEditorProps {
  width: number;
  height: number;
}

export const FloorplanEditor: React.FC<FloorplanEditorProps> = ({
  width,
  height,
}) => {
  const stageRef = useRef<Konva.Stage>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Core state
  const [tool, setTool] = useState<Tool>('select');
  const [walls, setWalls] = useState<Wall[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [objects, setObjects] = useState<FloorplanObject[]>([]);
  const [layers, setLayers] = useState<FloorplanLayer[]>([]);

  // Drawing state
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentWall, setCurrentWall] = useState<Point | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // View state
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [showGrid, setShowGrid] = useState(true);

  // Import state
  const [importedData, setImportedData] = useState<ImportedFloorplan | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);

  // Generate unique ID
  const generateId = () => Math.random().toString(36).substr(2, 9);

  // File import handler
  const handleFileImport = useCallback(async (file: File) => {
    setIsLoading(true);
    try {
      const fileExtension = file.name.toLowerCase().split('.').pop();

      if (fileExtension === 'dxf' || fileExtension === 'dwg') {
        // Mock DXF/DWG parsing - in real app would use library like dxf-parser
        const mockData: ImportedFloorplan = {
          layers: [
            {
              id: 'walls',
              name: 'Walls',
              visible: true,
              color: '#000000',
              entities: [],
            },
            {
              id: 'doors',
              name: 'Doors',
              visible: true,
              color: '#8B4513',
              entities: [],
            },
            {
              id: 'windows',
              name: 'Windows',
              visible: true,
              color: '#87CEEB',
              entities: [],
            },
            {
              id: 'dimensions',
              name: 'Dimensions',
              visible: false,
              color: '#666666',
              entities: [],
            },
          ],
          entities: [],
          bounds: { minX: 0, minY: 0, maxX: 1000, maxY: 800 },
          scale: 1,
          units: 'mm',
        };

        // Generate mock walls from imported data
        const mockWalls: Wall[] = [
          {
            id: generateId(),
            start: { x: 100, y: 100 },
            end: { x: 500, y: 100 },
            thickness: 10,
            layer: 'walls',
          },
          {
            id: generateId(),
            start: { x: 500, y: 100 },
            end: { x: 500, y: 400 },
            thickness: 10,
            layer: 'walls',
          },
          {
            id: generateId(),
            start: { x: 500, y: 400 },
            end: { x: 100, y: 400 },
            thickness: 10,
            layer: 'walls',
          },
          {
            id: generateId(),
            start: { x: 100, y: 400 },
            end: { x: 100, y: 100 },
            thickness: 10,
            layer: 'walls',
          },
        ];

        setImportedData(mockData);
        setLayers(mockData.layers);
        setWalls(mockWalls);

        // Auto-detect rooms
        detectRooms(mockWalls);
      } else if (
        fileExtension === 'png' ||
        fileExtension === 'jpg' ||
        fileExtension === 'jpeg'
      ) {
        // Handle image import with background overlay
        const imageUrl = URL.createObjectURL(file);
        console.log('Image imported:', imageUrl);
      }
    } catch (error) {
      console.error('Import failed:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Room detection algorithm
  const detectRooms = useCallback((wallList: Wall[]) => {
    // Simple room detection - find enclosed areas
    // In real implementation, would use more sophisticated polygon detection
    const detectedRooms: Room[] = [
      {
        id: generateId(),
        name: 'Room 1',
        boundary: [
          { x: 100, y: 100 },
          { x: 500, y: 100 },
          { x: 500, y: 400 },
          { x: 100, y: 400 },
        ],
        area: 400 * 300, // in mm²
        color: 'rgba(135, 206, 250, 0.2)',
        center: { x: 300, y: 250 },
        detected: true,
      },
    ];

    setRooms(detectedRooms);
  }, []);

  // Layer visibility toggle
  const toggleLayerVisibility = useCallback((layerId: string) => {
    setLayers((prev) =>
      prev.map((layer) =>
        layer.id === layerId ? { ...layer, visible: !layer.visible } : layer
      )
    );
  }, []);

  // Handle mouse events for drawing walls
  const handleStageMouseDown = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      if (tool !== 'wall') return;

      const stage = e.target.getStage();
      if (!stage) return;

      const pos = stage.getPointerPosition();
      if (!pos) return;

      if (!isDrawing) {
        // Start drawing a wall
        setCurrentWall(pos);
        setIsDrawing(true);
      } else {
        // Finish drawing a wall
        if (currentWall) {
          const newWall: Wall = {
            id: generateId(),
            start: currentWall,
            end: pos,
            thickness: 10,
          };
          setWalls((prev) => [...prev, newWall]);
        }
        setCurrentWall(null);
        setIsDrawing(false);
      }
    },
    [tool, isDrawing, currentWall]
  );

  // Handle adding doors
  const handleAddDoor = useCallback((position: Point) => {
    const newDoor: FloorplanObject = {
      id: generateId(),
      type: 'door',
      position,
      rotation: 0,
      width: 80,
      height: 10,
      name: 'Door',
    };
    setObjects((prev) => [...prev, newDoor]);
  }, []);

  // Handle adding windows
  const handleAddWindow = useCallback((position: Point) => {
    const newWindow: FloorplanObject = {
      id: generateId(),
      type: 'window',
      position,
      rotation: 0,
      width: 120,
      height: 10,
      name: 'Window',
    };
    setObjects((prev) => [...prev, newWindow]);
  }, []);

  // Handle adding furniture
  const handleAddFurniture = useCallback(
    (position: Point, furnitureType: string = 'Table') => {
      const newFurniture: FloorplanObject = {
        id: generateId(),
        type: 'furniture',
        position,
        rotation: 0,
        width: 100,
        height: 60,
        name: furnitureType,
      };
      setObjects((prev) => [...prev, newFurniture]);
    },
    []
  );

  // Handle adding electrical objects (sockets, switches, lights, sensors)
  const handleAddObject = useCallback(
    (
      position: Point,
      type: string,
      name: string,
      width: number,
      height: number
    ) => {
      const newObject: FloorplanObject = {
        id: generateId(),
        type: type as 'socket' | 'switch' | 'light' | 'sensor',
        position,
        rotation: 0,
        width,
        height,
        name,
      };
      setObjects((prev) => [...prev, newObject]);
    },
    []
  );

  // Manual room detection trigger
  const handleRoomDetection = useCallback(() => {
    if (walls.length < 3) {
      alert('Need at least 3 walls to detect rooms. Draw some walls first!');
      return;
    }

    // Clear existing rooms first
    setRooms([]);

    // Enhanced room detection algorithm
    const detectedRooms = detectRoomsFromWalls(walls);
    setRooms(detectedRooms);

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
  }, [walls]);

  // Room detection at specific position (click-based)
  const handleRoomDetectionAtPosition = useCallback((clickPosition: Point) => {
    if (walls.length < 3) {
      alert('Need at least 3 walls to detect rooms. Draw some walls first!');
      return;
    }

    // Find the room that contains the clicked position
    const roomAtPosition = findRoomAtPosition(clickPosition, walls);
    
    if (roomAtPosition) {
      // Check if a room already exists at this position
      const existingRoom = rooms.find(room => {
        // Check if the click position is inside an existing room
        const roomBounds = room.boundary;
        const minX = Math.min(...roomBounds.map(p => p.x));
        const maxX = Math.max(...roomBounds.map(p => p.x));
        const minY = Math.min(...roomBounds.map(p => p.y));
        const maxY = Math.max(...roomBounds.map(p => p.y));
        
        return clickPosition.x >= minX && clickPosition.x <= maxX && 
               clickPosition.y >= minY && clickPosition.y <= maxY;
      });
      
      if (existingRoom) {
        alert('Room already exists at this location!');
        return;
      }
      
      // Add the new room to existing rooms
      setRooms(prevRooms => [...prevRooms, roomAtPosition]);
      
      const areaInMeters = Math.round(roomAtPosition.area / 400);
      alert(`Room detected! Area: ${areaInMeters} m²`);
    } else {
      alert('No room found at this location. Click inside an enclosed area.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [walls]);

  // Find room at specific position
  const findRoomAtPosition = useCallback((position: Point, wallList: Wall[]): Room | null => {
    // Find the smallest enclosed area that contains the clicked point
    const enclosedArea = findSmallestEnclosingRoom(position, wallList);
    
    if (enclosedArea) {
      const area = calculatePolygonArea(enclosedArea);
      if (area > 2000) { // Reduced minimum room size filter for smaller rooms
        const center = calculatePolygonCenter(enclosedArea);
        
        return {
          id: generateId(),
          name: `Room`,
          boundary: enclosedArea,
          area: area,
          color: `hsla(220, 50%, 80%, 0.3)`,
          center: center,
          detected: true
        };
      }
    }
    
    return null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Find the smallest room that contains the click point
  const findSmallestEnclosingRoom = useCallback((clickPoint: Point, wallList: Wall[]): Point[] | null => {
    // Find the nearest wall in each direction from the click point
    let nearestTop = Infinity;
    let nearestBottom = -Infinity;
    let nearestLeft = -Infinity;
    let nearestRight = Infinity;

    // Check each wall to find boundaries
    for (const wall of wallList) {
      const isHorizontal = Math.abs(wall.start.y - wall.end.y) < Math.abs(wall.start.x - wall.end.x);
      
      if (isHorizontal) {
        // Horizontal wall
        const wallY = (wall.start.y + wall.end.y) / 2;
        const wallMinX = Math.min(wall.start.x, wall.end.x);
        const wallMaxX = Math.max(wall.start.x, wall.end.x);
        
        // Check if this wall could bound the click point
        if (wallMinX <= clickPoint.x && wallMaxX >= clickPoint.x) {
          if (wallY >= clickPoint.y && wallY < nearestTop) {
            nearestTop = wallY;
          }
          if (wallY <= clickPoint.y && wallY > nearestBottom) {
            nearestBottom = wallY;
          }
        }
      } else {
        // Vertical wall
        const wallX = (wall.start.x + wall.end.x) / 2;
        const wallMinY = Math.min(wall.start.y, wall.end.y);
        const wallMaxY = Math.max(wall.start.y, wall.end.y);
        
        // Check if this wall could bound the click point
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

    // Check if we found walls in all directions
    if (nearestTop !== Infinity && nearestBottom !== -Infinity && 
        nearestLeft !== -Infinity && nearestRight !== Infinity) {
      
      // Add padding to keep room inside walls
      const padding = 10;
      const roomLeft = nearestLeft + padding;
      const roomRight = nearestRight - padding;
      const roomTop = nearestBottom + padding;
      const roomBottom = nearestTop - padding;

      // Validate room size
      if (roomRight > roomLeft + 40 && roomBottom > roomTop + 40) {
        return [
          { x: roomLeft, y: roomTop },
          { x: roomRight, y: roomTop },
          { x: roomRight, y: roomBottom },
          { x: roomLeft, y: roomBottom }
        ];
      }
    }

    return null;
  }, []);

  // Enhanced room detection algorithm
  const detectRoomsFromWalls = useCallback((wallList: Wall[]): Room[] => {
    if (wallList.length < 3) return [];

    const detectedRooms: Room[] = [];

    // Find all enclosed areas using the improved algorithm
    const enclosedAreas = findEnclosedAreas(wallList);

    // Filter out very small areas and create room objects
    enclosedAreas.forEach((area, index) => {
      const areaSize = calculatePolygonArea(area);
      if (areaSize > 10000) {
        // Minimum room size filter (equivalent to ~25 m²)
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Find rectangular rooms by analyzing wall patterns
  const findRectangularRooms = useCallback((wallList: Wall[]): Point[][] => {
    const rooms: Point[][] = [];
    
    // Get all horizontal and vertical walls
    const horizontalWalls = wallList.filter(wall => 
      Math.abs(wall.start.y - wall.end.y) < 10 // Nearly horizontal
    );
    const verticalWalls = wallList.filter(wall => 
      Math.abs(wall.start.x - wall.end.x) < 10 // Nearly vertical
    );

    // Sort walls by position
    horizontalWalls.sort((a, b) => a.start.y - b.start.y);
    verticalWalls.sort((a, b) => a.start.x - b.start.x);

    // Find potential room boundaries by checking for rectangular patterns
    for (let i = 0; i < horizontalWalls.length - 1; i++) {
      for (let j = i + 1; j < horizontalWalls.length; j++) {
        const topWall = horizontalWalls[i];
        const bottomWall = horizontalWalls[j];
        
        // Check if these walls could form top and bottom of a rectangle
        if (Math.abs(bottomWall.start.y - topWall.start.y) > 60) { // Minimum height
          
          // Find vertical walls that could complete this rectangle
          for (let k = 0; k < verticalWalls.length - 1; k++) {
            for (let l = k + 1; l < verticalWalls.length; l++) {
              const leftWall = verticalWalls[k];
              const rightWall = verticalWalls[l];
              
              // Check if these vertical walls align with the horizontal walls
              if (Math.abs(rightWall.start.x - leftWall.start.x) > 60) { // Minimum width
                
                // Check if the walls form a complete rectangle
                const room = checkForCompleteRectangle(topWall, bottomWall, leftWall, rightWall, wallList);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Check if four walls form a complete rectangle and return the room area
  const checkForCompleteRectangle = useCallback((
    topWall: Wall,
    bottomWall: Wall, 
    leftWall: Wall,
    rightWall: Wall,
    allWalls: Wall[]
  ): Point[] | null => {
    
    // Calculate the theoretical rectangle bounds
    const left = Math.min(leftWall.start.x, leftWall.end.x);
    const right = Math.max(rightWall.start.x, rightWall.end.x);
    const top = Math.min(topWall.start.y, topWall.end.y);
    const bottom = Math.max(bottomWall.start.y, bottomWall.end.y);
    
    const tolerance = 25;
    
    // Check if we have walls covering all four sides of this rectangle
    const hasTopCoverage = checkWallCoverage(allWalls, left, right, top, top, tolerance, true);
    const hasBottomCoverage = checkWallCoverage(allWalls, left, right, bottom, bottom, tolerance, true);
    const hasLeftCoverage = checkWallCoverage(allWalls, left, left, top, bottom, tolerance, false);
    const hasRightCoverage = checkWallCoverage(allWalls, right, right, top, bottom, tolerance, false);
    
    if (hasTopCoverage && hasBottomCoverage && hasLeftCoverage && hasRightCoverage) {
      // Add padding to make room inside the walls
      const padding = 15;
      return [
        { x: left + padding, y: top + padding },
        { x: right - padding, y: top + padding },
        { x: right - padding, y: bottom - padding },
        { x: left + padding, y: bottom - padding }
      ];
    }
    
    return null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Check if there's wall coverage along a line segment
  const checkWallCoverage = useCallback((
    walls: Wall[], 
    x1: number, 
    x2: number, 
    y1: number, 
    y2: number, 
    tolerance: number,
    isHorizontal: boolean
  ): boolean => {
    const relevantWalls = walls.filter(wall => {
      if (isHorizontal) {
        // For horizontal coverage, check walls that are roughly at the same Y level
        return Math.abs(wall.start.y - y1) < tolerance && Math.abs(wall.end.y - y1) < tolerance;
      } else {
        // For vertical coverage, check walls that are roughly at the same X level
        return Math.abs(wall.start.x - x1) < tolerance && Math.abs(wall.end.x - x1) < tolerance;
      }
    });

    if (relevantWalls.length === 0) return false;

    // Check if the walls provide sufficient coverage
    let totalCoverage = 0;
    const targetLength = isHorizontal ? Math.abs(x2 - x1) : Math.abs(y2 - y1);
    
    relevantWalls.forEach(wall => {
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

    // Require at least 80% coverage
    return totalCoverage >= targetLength * 0.8;
  }, []);

  // Find enclosed areas from wall network
  const findEnclosedAreas = useCallback((wallList: Wall[]): Point[][] => {
    const enclosedAreas: Point[][] = [];

    if (wallList.length < 4) return enclosedAreas;

    // Use a grid-based approach to find rectangular rooms
    const rectangularRooms = findRectangularRooms(wallList);
    
    return rectangularRooms;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Calculate polygon area
  const calculatePolygonArea = useCallback((points: Point[]): number => {
    let area = 0;
    for (let i = 0; i < points.length; i++) {
      const j = (i + 1) % points.length;
      area += points[i].x * points[j].y;
      area -= points[j].x * points[i].y;
    }
    return Math.abs(area) / 2;
  }, []);

  // Calculate polygon center
  const calculatePolygonCenter = useCallback((points: Point[]): Point => {
    const sumX = points.reduce((sum, point) => sum + point.x, 0);
    const sumY = points.reduce((sum, point) => sum + point.y, 0);
    return {
      x: sumX / points.length,
      y: sumY / points.length
    };
  }, []);

  // Handle tool-specific clicks
  const handleToolClick = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      const stage = e.target.getStage();
      if (!stage) return;

      const pos = stage.getPointerPosition();
      if (!pos) return;

      switch (tool) {
        case 'door':
          handleAddDoor(pos);
          break;
        case 'window':
          handleAddWindow(pos);
          break;
        case 'furniture':
          handleAddFurniture(pos);
          break;
        case 'socket':
          handleAddObject(pos, 'socket', 'Socket', 20, 20);
          break;
        case 'switch':
          handleAddObject(pos, 'switch', 'Switch', 20, 20);
          break;
        case 'light':
          handleAddObject(pos, 'light', 'Light', 30, 30);
          break;
        case 'sensor':
          handleAddObject(pos, 'sensor', 'Sensor', 25, 25);
          break;
        case 'room':
          handleRoomDetectionAtPosition(pos);
          break;
      }
    },
    [
      tool,
      handleAddDoor,
      handleAddWindow,
      handleAddFurniture,
      handleAddObject,
      handleRoomDetectionAtPosition,
    ]
  );

  // Handle object dragging
  const handleObjectDragEnd = useCallback((objectId: string, newPos: Point) => {
    setObjects((prev) =>
      prev.map((obj) =>
        obj.id === objectId ? { ...obj, position: newPos } : obj
      )
    );
  }, []);

  // Clear all elements
  const clearAll = useCallback(() => {
    setWalls([]);
    setRooms([]);
    setObjects([]);
    setCurrentWall(null);
    setIsDrawing(false);
  }, []);

  // Delete selected object
  const deleteSelected = useCallback(() => {
    if (!selectedId) return;

    setWalls((prev) => prev.filter((wall) => wall.id !== selectedId));
    setObjects((prev) => prev.filter((obj) => obj.id !== selectedId));
    setSelectedId(null);
  }, [selectedId]);

  // Rotate selected object
  const rotateSelected = useCallback(() => {
    if (!selectedId) return;

    setObjects((prev) =>
      prev.map((obj) =>
        obj.id === selectedId
          ? { ...obj, rotation: (obj.rotation + 90) % 360 }
          : obj
      )
    );
  }, [selectedId]);

  // Export floorplan with comprehensive manifest
  const exportFloorplan = useCallback(() => {
    const manifest = {
      version: '1.0.0',
      metadata: {
        title: 'Floorplan Export',
        createdAt: new Date().toISOString(),
        scale: scale,
        units: 'mm',
        bounds: {
          minX: Math.min(...walls.map((w) => Math.min(w.start.x, w.end.x))),
          minY: Math.min(...walls.map((w) => Math.min(w.start.y, w.end.y))),
          maxX: Math.max(...walls.map((w) => Math.max(w.start.x, w.end.x))),
          maxY: Math.max(...walls.map((w) => Math.max(w.start.y, w.end.y))),
        },
      },
      layers: layers,
      walls: walls.map((wall) => ({
        ...wall,
        length: Math.sqrt(
          Math.pow(wall.end.x - wall.start.x, 2) +
            Math.pow(wall.end.y - wall.start.y, 2)
        ),
        angle:
          Math.atan2(wall.end.y - wall.start.y, wall.end.x - wall.start.x) *
          (180 / Math.PI),
      })),
      rooms: rooms.map((room) => ({
        ...room,
        perimeter: calculateRoomPerimeter(room.boundary),
      })),
      objects: objects.map((obj) => ({
        ...obj,
        // Convert to DWG coordinate system (relative to origin)
        dwgCoordinates: {
          x: obj.position.x - width / 2, // Offset from center
          y: height / 2 - obj.position.y, // Flip Y axis for DWG
          z: 0,
        },
        properties: {
          ...obj.properties,
          type: obj.type,
          rotationRadians: obj.rotation * (Math.PI / 180),
        },
      })),
      exportInfo: {
        exportedAt: new Date().toISOString(),
        exportFormat: 'JSON',
        canConvertToDXF: true,
        suggestedDXFConversion: {
          method: 'Use AutoCAD COM API or Open Design Alliance SDK',
          steps: [
            '1. Parse JSON manifest',
            '2. Create DXF document structure',
            '3. Add layers from manifest.layers',
            '4. Draw lines for walls using start/end coordinates',
            '5. Insert blocks for objects at dwgCoordinates',
            '6. Add room labels as TEXT entities',
            '7. Set proper units and scale',
          ],
        },
      },
    };

    const dataStr = JSON.stringify(manifest, null, 2);
    const dataUri =
      'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);

    const exportFileDefaultName = `floorplan-${Date.now()}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [walls, objects, rooms, layers, scale, width, height]);

  // Calculate room perimeter
  const calculateRoomPerimeter = useCallback((boundary: Point[]): number => {
    let perimeter = 0;
    for (let i = 0; i < boundary.length; i++) {
      const current = boundary[i];
      const next = boundary[(i + 1) % boundary.length];
      perimeter += Math.sqrt(
        Math.pow(next.x - current.x, 2) + Math.pow(next.y - current.y, 2)
      );
    }
    return perimeter;
  }, []);

  // Handle keyboard shortcuts
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        deleteSelected();
      }
      if (e.key === 'Escape') {
        setSelectedId(null);
        setCurrentWall(null);
        setIsDrawing(false);
      }
      if (e.key === 'r' || e.key === 'R') {
        rotateSelected();
      }
    },
    [deleteSelected, rotateSelected]
  );

  return (
    <div className="floorplan-editor" onKeyDown={handleKeyDown} tabIndex={0}>
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".dxf,.dwg,.png,.jpg,.jpeg"
        style={{ display: 'none' }}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFileImport(file);
        }}
      />

      {/* Main Toolbar */}
      <div
        className="toolbar"
        style={{
          padding: '10px',
          borderBottom: '1px solid #ccc',
          backgroundColor: '#f5f5f5',
          display: 'flex',
          gap: '10px',
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        {/* File Operations */}
        <div style={{ display: 'flex', gap: '5px', marginRight: '15px' }}>
          <button
            onClick={() => fileInputRef.current?.click()}
            style={{
              padding: '8px 16px',
              backgroundColor: '#007acc',
              color: '#fff',
              border: '1px solid #ccc',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            📁 Import DXF/DWG
          </button>
          <button
            onClick={exportFloorplan}
            style={{
              padding: '8px 16px',
              backgroundColor: '#28a745',
              color: '#fff',
              border: '1px solid #ccc',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            💾 Export JSON
          </button>
        </div>

        {/* Drawing Tools */}
        <div style={{ display: 'flex', gap: '5px', marginRight: '15px' }}>
          <button
            onClick={() => setTool('select')}
            style={{
              padding: '8px 16px',
              backgroundColor: tool === 'select' ? '#007acc' : '#fff',
              color: tool === 'select' ? '#fff' : '#000',
              border: '1px solid #ccc',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            ↖️ Select
          </button>
          <button
            onClick={() => setTool('wall')}
            style={{
              padding: '8px 16px',
              backgroundColor: tool === 'wall' ? '#007acc' : '#fff',
              color: tool === 'wall' ? '#fff' : '#000',
              border: '1px solid #ccc',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            🧱 Wall
          </button>
          <button
            onClick={() => setTool('room')}
            style={{
              padding: '8px 16px',
              backgroundColor: tool === 'room' ? '#007acc' : '#fff',
              color: tool === 'room' ? '#fff' : '#000',
              border: '1px solid #ccc',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            🏠 Room
          </button>
        </div>

        {/* Object Tools */}
        <div style={{ display: 'flex', gap: '5px', marginRight: '15px' }}>
          <button
            onClick={() => setTool('door')}
            style={{
              padding: '8px 16px',
              backgroundColor: tool === 'door' ? '#007acc' : '#fff',
              color: tool === 'door' ? '#fff' : '#000',
              border: '1px solid #ccc',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            🚪 Door
          </button>
          <button
            onClick={() => setTool('window')}
            style={{
              padding: '8px 16px',
              backgroundColor: tool === 'window' ? '#007acc' : '#fff',
              color: tool === 'window' ? '#fff' : '#000',
              border: '1px solid #ccc',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            🪟 Window
          </button>
          <button
            onClick={() => setTool('socket')}
            style={{
              padding: '8px 16px',
              backgroundColor: tool === 'socket' ? '#007acc' : '#fff',
              color: tool === 'socket' ? '#fff' : '#000',
              border: '1px solid #ccc',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            🔌 Socket
          </button>
          <button
            onClick={() => setTool('switch')}
            style={{
              padding: '8px 16px',
              backgroundColor: tool === 'switch' ? '#007acc' : '#fff',
              color: tool === 'switch' ? '#fff' : '#000',
              border: '1px solid #ccc',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            💡 Switch
          </button>
          <button
            onClick={() => setTool('light')}
            style={{
              padding: '8px 16px',
              backgroundColor: tool === 'light' ? '#007acc' : '#fff',
              color: tool === 'light' ? '#fff' : '#000',
              border: '1px solid #ccc',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            💡 Light
          </button>
          <button
            onClick={() => setTool('sensor')}
            style={{
              padding: '8px 16px',
              backgroundColor: tool === 'sensor' ? '#007acc' : '#fff',
              color: tool === 'sensor' ? '#fff' : '#000',
              border: '1px solid #ccc',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            📡 Sensor
          </button>
        </div>

        {/* View Controls */}
        <div style={{ display: 'flex', gap: '5px', marginRight: '15px' }}>
          <button
            onClick={() => setShowGrid(!showGrid)}
            style={{
              padding: '8px 16px',
              backgroundColor: showGrid ? '#007acc' : '#fff',
              color: showGrid ? '#fff' : '#000',
              border: '1px solid #ccc',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            ⊞ Grid
          </button>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '5px', marginLeft: 'auto' }}>
          {selectedId && (
            <>
              <button
                onClick={rotateSelected}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#17a2b8',
                  color: '#fff',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
              >
                ↻ Rotate
              </button>
              <button
                onClick={deleteSelected}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#ffc107',
                  color: '#000',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
              >
                🗑️ Delete
              </button>
            </>
          )}
          <button
            onClick={clearAll}
            style={{
              padding: '8px 16px',
              backgroundColor: '#dc3545',
              color: '#fff',
              border: '1px solid #ccc',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            🗑️ Clear All
          </button>
        </div>
      </div>

      {/* Status Bar */}
      <div
        style={{
          padding: '5px 10px',
          backgroundColor: '#e9ecef',
          fontSize: '12px',
          color: '#666',
          borderBottom: '1px solid #ccc',
        }}
      >
        {tool === 'wall' && isDrawing && 'Click to finish wall'}
        {tool === 'wall' && !isDrawing && 'Click to start drawing a wall'}
        {tool === 'door' && 'Click to place a door'}
        {tool === 'window' && 'Click to place a window'}
        {tool === 'socket' && 'Click to place an electrical socket'}
        {tool === 'switch' && 'Click to place a light switch'}
        {tool === 'light' && 'Click to place a light fixture'}
        {tool === 'sensor' && 'Click to place a sensor'}
        {tool === 'furniture' && 'Click to place furniture'}
        {tool === 'room' && 'Click to detect rooms automatically'}
        {tool === 'select' &&
          'Click and drag objects to move • Press R to rotate • Del to delete'}
        <span style={{ marginLeft: '20px' }}>
          Walls: {walls.length} | Objects: {objects.length} | Rooms:{' '}
          {rooms.length}
        </span>
        {selectedId && (
          <span style={{ marginLeft: '20px', color: '#007acc' }}>
            Selected:{' '}
            {objects.find((obj) => obj.id === selectedId)?.name || 'Wall'} •
            Rotation:{' '}
            {objects.find((obj) => obj.id === selectedId)?.rotation || 0}°
          </span>
        )}
        {layers.length > 0 && (
          <span style={{ marginLeft: '20px' }}>
            Scale: 1:{Math.round(1 / scale)} | Units: mm
          </span>
        )}
      </div>

      {/* Canvas */}
      <Stage
        width={width}
        height={height - 100} // Account for toolbar height
        ref={stageRef}
        onMouseDown={tool === 'wall' ? handleStageMouseDown : handleToolClick}
        style={{
          border: '1px solid #ddd',
          cursor: tool === 'select' ? 'default' : 'crosshair',
        }}
      >
        <Layer>
          {/* Grid */}
          {Array.from({ length: Math.ceil(width / 20) }).map((_, i) => (
            <Line
              key={`grid-v-${i}`}
              points={[i * 20, 0, i * 20, height]}
              stroke="#f0f0f0"
              strokeWidth={1}
            />
          ))}
          {Array.from({ length: Math.ceil(height / 20) }).map((_, i) => (
            <Line
              key={`grid-h-${i}`}
              points={[0, i * 20, width, i * 20]}
              stroke="#f0f0f0"
              strokeWidth={1}
            />
          ))}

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
                onClick={() => setSelectedId(wall.id)}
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

          {/* Rooms */}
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
                onClick={() => setSelectedId(room.id)}
              />
              {/* Room label */}
              <Text
                x={room.center.x - room.name.length * 4}
                y={room.center.y - 10}
                text={room.name}
                fontSize={14}
                fill="#333"
                fontFamily="Arial"
                onClick={() => setSelectedId(room.id)}
              />
              {/* Room area display */}
              <Text
                x={room.center.x - 25}
                y={room.center.y + 5}
                text={`${Math.round(room.area / 400)} m²`}
                fontSize={10}
                fill="#666"
                fontFamily="Arial"
                onClick={() => setSelectedId(room.id)}
              />
            </Group>
          ))}

          {/* Current wall being drawn */}
          {isDrawing && currentWall && (
            <Circle
              x={currentWall.x}
              y={currentWall.y}
              radius={5}
              fill="#007acc"
            />
          )}

          {/* Objects (doors, windows, furniture) */}
          {objects.map((obj) => (
            <Group
              key={obj.id}
              x={obj.position.x}
              y={obj.position.y}
              rotation={obj.rotation}
              draggable={tool === 'select'}
              onDragEnd={(e) => {
                const newPos = { x: e.target.x(), y: e.target.y() };
                handleObjectDragEnd(obj.id, newPos);
              }}
              onClick={() => setSelectedId(obj.id)}
            >
              <Rect
                width={obj.width}
                height={obj.height}
                fill={
                  obj.type === 'door'
                    ? '#8B4513'
                    : obj.type === 'window'
                    ? '#87CEEB'
                    : '#DEB887'
                }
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
        </Layer>
      </Stage>
    </div>
  );
};
