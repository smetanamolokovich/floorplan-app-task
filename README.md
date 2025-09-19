# Floorplan Editor

A modern, interactive floorplan editor built with React, TypeScript, and Konva.js. This application allows users to create, edit, and manage architectural floorplans with advanced features like room detection, wall drawing, and object placement.

## Features

- **Interactive Canvas**: Built with Konva.js for smooth 2D graphics rendering
- **Wall Drawing**: Draw and edit walls with precision
- **Room Detection**: Automatic and manual room detection with area calculations
- **Object Placement**: Place and manage furniture, doors, windows, and other objects
- **Layer Management**: Organize elements with layers (walls, electrical, plumbing, etc.)
- **File Operations**: Import/export floorplans in various formats
- **Responsive Design**: Built with Tailwind CSS for modern UI

## Architecture

This project uses a modular architecture with:

- **React Components**: Organized into focused, reusable components
- **Custom Hooks**: Business logic encapsulated in custom React hooks
- **TypeScript**: Full type safety throughout the application
- **Nx Monorepo**: Scalable workspace structure with apps and shared libraries

## Getting Started

### Development Server

To run the floorplan editor in development mode:

```sh
npx nx serve floorplan-app
```

The application will be available at `http://localhost:4200`

### Production Build

To create a production build:

```sh
npx nx build floorplan-app
```

### API Server

To run the backend API server:

```sh
npx nx serve floorplan-api
```

## Project Structure

```
floorplan-workspace/
├── apps/
│   ├── floorplan-app/           # Main React application
│   │   ├── src/
│   │   │   ├── components/      # React components
│   │   │   ├── hooks/           # Custom React hooks
│   │   │   ├── services/        # Business logic services
│   │   │   ├── utils/           # Utility functions
│   │   │   ├── types/           # TypeScript type definitions
│   │   │   └── core/            # Core engine classes
│   │   └── ...
│   └── floorplan-api/           # Backend API server
└── libs/
    └── shared/                  # Shared types and utilities
```

## Available Commands

### View Project Information

```sh
npx nx show project floorplan-app
npx nx show project floorplan-api
```

### Run Tests

```sh
npx nx test floorplan-app
npx nx test floorplan-api
```

### Lint Code

```sh
npx nx lint floorplan-app
npx nx lint floorplan-api
```

## Key Components

### FloorplanEditor

The main component that orchestrates the entire floorplan editing experience. It manages the canvas, tools, and user interactions.

### Custom Hooks

- **useFloorplanState**: Manages the global state of the floorplan
- **useWallDrawing**: Handles wall creation and editing logic
- **useRoomDetection**: Manages room detection algorithms
- **useObjectPlacement**: Controls object placement and manipulation

### Core Engine

- **FloorplanEngine**: Core business logic engine for state management and operations
- **Geometry utilities**: Mathematical functions for geometric calculations
- **Room detection algorithms**: Advanced algorithms for automatic room detection

## Technologies Used

- **React 18**: Modern React with hooks and concurrent features
- **TypeScript**: Type-safe JavaScript development
- **Konva.js**: 2D canvas library for graphics rendering
- **Tailwind CSS**: Utility-first CSS framework
- **Nx**: Monorepo management and build system
- **Vite**: Fast build tool and development server

## Development Guidelines

### Code Organization

- Components are organized by feature and responsibility
- Custom hooks encapsulate business logic
- TypeScript interfaces define clear contracts
- Utility functions are pure and testable

### Best Practices

- Use TypeScript for type safety
- Follow React hooks patterns
- Implement proper error handling
- Write descriptive component and function names
- Keep components focused and single-purpose

## Contributing

### Adding New Features

To add new components:

```sh
# Generate a new React component
npx nx g @nx/react:component MyComponent --project=floorplan-app
```

To add new libraries:

```sh
# Generate a new library for shared utilities
npx nx g @nx/react:lib my-feature
```

### Code Style

- Use ESLint and Prettier for code formatting
- Follow TypeScript best practices
- Write meaningful commit messages
- Add tests for new functionality

## Nx Workspace Features

This project leverages Nx for:

- **Dependency Graph**: Visualize project dependencies with `npx nx graph`
- **Affected Commands**: Run tasks only on changed projects
- **Code Generation**: Scaffold new components and libraries
- **Caching**: Intelligent build and test caching

## License

This project is licensed under the MIT License.

## Support

For questions, issues, or contributions, please refer to the project documentation or create an issue in the repository.

---

Built with ❤️ using React, TypeScript, and Nx
