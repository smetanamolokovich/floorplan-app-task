import {
  Wall,
  Room,
  FloorplanObject,
  FloorplanLayer,
  ImportedFloorplan,
} from '../types';
import { calculatePolygonPerimeter } from '../utils/geometry';

// Generate unique ID
const generateId = () => Math.random().toString(36).substr(2, 9);

export class FileOperationsService {
  static async handleFileImport(file: File): Promise<{
    importedData: ImportedFloorplan;
    walls: Wall[];
    layers: FloorplanLayer[];
  }> {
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

      return {
        importedData: mockData,
        walls: mockWalls,
        layers: mockData.layers,
      };
    } else if (
      fileExtension === 'png' ||
      fileExtension === 'jpg' ||
      fileExtension === 'jpeg'
    ) {
      // Handle image import with background overlay
      const imageUrl = URL.createObjectURL(file);
      console.log('Image imported:', imageUrl);

      return {
        importedData: {
          layers: [],
          entities: [],
          bounds: { minX: 0, minY: 0, maxX: 1000, maxY: 800 },
          scale: 1,
          units: 'mm',
        },
        walls: [],
        layers: [],
      };
    }

    throw new Error('Unsupported file format');
  }

  static exportFloorplan(
    walls: Wall[],
    rooms: Room[],
    objects: FloorplanObject[],
    layers: FloorplanLayer[],
    scale: number,
    width: number,
    height: number
  ): void {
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
        perimeter: calculatePolygonPerimeter(room.boundary),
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
  }
}
