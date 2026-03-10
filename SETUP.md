# Ablefield - Setup Guide

## Prerequisites
- Node.js (v18 or higher recommended)
- npm or yarn package manager

## Installation Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```

The application will start on `http://localhost:3000` and automatically open in your browser.

### 3. Build for Production
```bash
npm run build
```

The production build will be output to the `build` directory.

## Project Structure
- `/src` - Source code
  - `/components` - React components
  - `/lib` - Utility functions and helpers
  - `/types` - TypeScript type definitions
  - `/utils` - Utility functions
  - `/styles` - Global styles
- `/public` or `/src/assets` - Static assets
- `vite.config.ts` - Vite configuration
- `tailwind.config.ts` - Tailwind CSS configuration
- `tsconfig.json` - TypeScript configuration

## Configuration Files Added
The following configuration files have been created for you:

1. **tsconfig.json** - TypeScript compiler configuration
2. **tsconfig.node.json** - TypeScript config for Vite/Node
3. **tailwind.config.ts** - Tailwind CSS configuration with custom theme
4. **postcss.config.cjs** - PostCSS configuration for processing CSS
5. **.gitignore** - Git ignore patterns

## Technologies Used
- **Vite** - Fast build tool and dev server
- **React 18** - UI framework
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **Radix UI** - Accessible component primitives
- **React Router** - Client-side routing
- **Lucide React** - Icon library

## Troubleshooting

### Port Already in Use
If port 3000 is already in use, edit `vite.config.ts` and change the port number in the `server` section.

### Module Not Found Errors
Make sure all dependencies are installed:
```bash
rm -rf node_modules package-lock.json
npm install
```

### TypeScript Errors
The project uses strict TypeScript settings. Check `tsconfig.json` if you need to adjust the strictness.

## Development
The project includes:
- Hot Module Replacement (HMR) for instant updates
- TypeScript type checking
- Path aliases (`@/` maps to `./src/`)
- SWC for fast compilation

Enjoy building with Ablefield! 🚀


