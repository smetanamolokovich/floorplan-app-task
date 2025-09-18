// Core geometric types
export interface Point2D {
  x: number;
  y: number;
}

export interface Vector2D {
  x: number;
  y: number;
}

export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

// Coordinate system and viewport
export interface Transform {
  scale: number;
  origin: Point2D;
  rotation: number;
}

export interface ViewportState {
  bounds: Bounds;
  zoom: number;
  pan: Point2D;
  center: Point2D;
}

// Layer management
export interface Layer {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  color: string;
  lineWeight: number;
  entities: Entity[];
  type: 'walls' | 'electrical' | 'plumbing' | 'furniture' | 'annotations' | 'custom';
}

// DXF/CAD entities
export interface Entity {
  id: string;
  type: 'LINE' | 'POLYLINE' | 'CIRCLE' | 'ARC' | 'TEXT' | 'BLOCK';
  layer: string;
  color?: string;
  lineWeight?: number;
  lineType?: string;
}

export interface LineEntity extends Entity {
  type: 'LINE';
  start: Point2D;
  end: Point2D;
}

export interface PolylineEntity extends Entity {
  type: 'POLYLINE';
  vertices: Point2D[];
  closed: boolean;
}

export interface CircleEntity extends Entity {
  type: 'CIRCLE';
  center: Point2D;
  radius: number;
}

export interface ArcEntity extends Entity {
  type: 'ARC';
  center: Point2D;
  radius: number;
  startAngle: number;
  endAngle: number;
}

export interface TextEntity extends Entity {
  type: 'TEXT';
  position: Point2D;
  text: string;
  height: number;
  rotation: number;
}

// Room detection
export interface Room {
  id: string;
  name?: string;
  boundary: Point2D[];
  center: Point2D;
  area: number;
  perimeter: number;
  type?: 'living' | 'bedroom' | 'bathroom' | 'kitchen' | 'hallway' | 'other';
}

// Object placement
export interface ObjectDefinition {
  id: string;
  name: string;
  category: 'electrical' | 'plumbing' | 'furniture' | 'fixture';
  type: string;
  dimensions: {
    width: number;
    height: number;
    depth?: number;
  };
  symbol?: string;
  properties: Record<string, string | number | boolean>;
}

export interface PlacedObject {
  id: string;
  definitionId: string;
  position: Point2D;
  rotation: number;
  scale: number;
  layer: string;
  room?: string;
  properties: Record<string, string | number | boolean>;
  type: string;
}

// Main floorplan state
export interface FloorplanManifest {
  version: string;
  metadata: {
    title: string;
    description?: string;
    scale: number;
    units: 'mm' | 'cm' | 'm' | 'in' | 'ft';
    createdAt: Date;
    modifiedAt: Date;
  };
  layers: Layer[];
  rooms: Room[];
  objects: PlacedObject[];
  settings: {
    showGrid: boolean;
    gridSize: number;
    snapToGrid: boolean;
    showRoomLabels: boolean;
    showDimensions: boolean;
  };
}

export interface FloorplanState {
  manifest: FloorplanManifest;
  viewport: ViewportState;
  selectedTool: 'select' | 'pan' | 'zoom' | 'measure' | 'place-object';
  selectedObjects: string[];
  visibleLayers: Set<string>;
  isLoading: boolean;
  loadingProgress: number;
  error: string | null;
}

// File handling
export interface FileImportOptions {
  preserveLayers: boolean;
  mergeMode: 'replace' | 'append' | 'merge';
  scale?: number;
  offset?: Point2D;
}

export interface ExportOptions {
  format: 'dxf' | 'json' | 'png' | 'svg';
  includeObjects: boolean;
  layerFilter?: string[];
  bounds?: Bounds;
  resolution?: number;
}

// Events
export interface FloorplanEvent {
  type: string;
  timestamp: Date;
  data: unknown;
}

export interface StateChangedEvent extends FloorplanEvent {
  type: 'stateChanged';
  data: FloorplanState;
}

export interface ObjectPlacedEvent extends FloorplanEvent {
  type: 'objectPlaced';
  data: PlacedObject;
}

export interface RoomDetectedEvent extends FloorplanEvent {
  type: 'roomDetected';
  data: Room[];
}

export interface ErrorEvent extends FloorplanEvent {
  type: 'error';
  data: {
    message: string;
    code?: string;
    details?: Record<string, unknown>;
  };
}
