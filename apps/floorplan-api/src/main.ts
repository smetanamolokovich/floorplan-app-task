import Koa from 'koa';
const Router = require('@koa/router');

const app = new Koa();
const router = new Router();

// Routes
router.get('/', (ctx: any) => {
  ctx.body = {
    message: 'Floorplan API Server',
    version: '1.0.0',
    endpoints: {
      '/health': 'GET - Health check',
      '/floorplans': 'GET - List saved floorplans',
      '/floorplans/:id': 'GET - Get specific floorplan',
    },
  };
});

// Get floorplans list
router.get('/floorplans', (ctx: any) => {
  ctx.body = {
    floorplans: [
      {
        id: 'fp1',
        title: 'Sample Apartment',
        createdAt: new Date().toISOString(),
        rooms: 4,
        objects: 12,
      },
      {
        id: 'fp2',
        title: 'Office Layout',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        rooms: 8,
        objects: 24,
      },
    ],
  };
});

// Get specific floorplan
router.get('/floorplans/:id', (ctx: any) => {
  const { id } = ctx.params;

  ctx.body = {
    id,
    title: `Floorplan ${id}`,
    manifest: {
      version: '1.0.0',
      metadata: {
        title: `Floorplan ${id}`,
        scale: 1,
        units: 'm',
        createdAt: new Date(),
        modifiedAt: new Date(),
      },
      layers: [
        {
          id: 'walls',
          name: 'Walls',
          visible: true,
          entities: [],
        },
      ],
      rooms: [
        {
          id: 'room1',
          name: 'Main Room',
          area: 20,
          boundary: [
            { x: 0, y: 0 },
            { x: 500, y: 0 },
            { x: 500, y: 400 },
            { x: 0, y: 400 },
          ],
          center: { x: 250, y: 200 },
        },
      ],
      objects: [],
      settings: {
        showGrid: true,
        gridSize: 20,
        snapToGrid: false,
        showRoomLabels: true,
        showDimensions: false,
      },
    },
  };
});

// Health check
router.get('/health', (ctx: any) => {
  ctx.body = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  };
});

app.use(router.routes());
app.use(router.allowedMethods());

const host = process.env.HOST ?? 'localhost';
const port = process.env.PORT ? Number(process.env.PORT) : 3000;

app.listen(port, host, () => {
  console.log(`[ ready ] http://${host}:${port}`);
  console.log(`🏠 Floorplan API Server running on port ${port}`);
});
