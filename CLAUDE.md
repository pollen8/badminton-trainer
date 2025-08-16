# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an **Exercise Tracker** application built with React Router v7, featuring server-side rendering and TypeScript. It's built on top of the React Router template and uses modern React patterns with Vite for development and bundling.

## Key Architecture

- **Framework**: React Router v7 with SSR enabled by default
- **Language**: TypeScript with strict mode enabled
- **Styling**: TailwindCSS v4 with Vite integration
- **Build Tool**: Vite with React Router dev tools
- **Module System**: ES modules throughout

### File Structure

- `app/` - Main application code
  - `root.tsx` - Root layout with error boundary and HTML shell
  - `routes.ts` - Route configuration using React Router's config API
  - `routes/` - Individual route components
  - `welcome/` - Welcome page components and assets
- `react-router.config.ts` - React Router configuration (SSR enabled)
- `tsconfig.json` - TypeScript configuration with path aliases (`~/*` → `./app/*`)

### Route System

Routes are defined in `app/routes.ts` using React Router's configuration API. The current setup uses a simple index route pointing to `routes/home.tsx`. Route components use the new type-safe Route types (e.g., `Route.MetaArgs`, `Route.ErrorBoundaryProps`).

## Development Commands

```bash
# Start development server with HMR
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Type checking and code generation
npm run typecheck
```

## Type System

- TypeScript paths are configured with `~/*` alias pointing to `./app/*`
- React Router generates types automatically in `.react-router/types/`
- Route components use generated types like `Route.MetaArgs` for type safety
- The `typecheck` command runs React Router's type generation before TypeScript checking

## Development Notes

- The app uses React Router's new file-based routing with explicit route configuration
- SSR is enabled by default but can be disabled in `react-router.config.ts`
- Error boundaries are configured in `root.tsx` with development-specific error details
- The welcome page is a placeholder - the actual exercise tracking features need to be implemented

## Coding

- Create small shared components in app/components. These should wrap the use of tailwind.
- Check in app/components to see if there is an existing component before trying to use one.
- Avoid making large files. Anything over 300 lines should be refactored into smaller files.
- pay attention to make the app accessible - using the wcag 2.2 standard
