# Acme DashHub (Prototype)

Prototype of a centralized dashboard link management platform for Acme, a fictional consulting company. Built as a university project at PUCPR.

## Tech Stack
- React 19 + TypeScript
- Vite 5
- Tailwind CSS
- React Router
- Context API + localStorage (mock persistence)

## Features (Mocked)
- Authentication flow (simulated) using `AuthContext`
- CRUD for Groups and Dashboards with `DataContext`
- Dashboard standardized URL preview and simulated redirect page
- Search/filter groups by name and dashboards by author / date order
- Local sample seed data auto-created when storage is empty
- Reusable confirmation dialogs wrapping create / edit / delete actions (see ConfirmProvider)

## Running
Install dependencies and start dev server:
```
npm install
npm run dev
```

## Docker
Build a production container image (multi-stage, served via Nginx):
```
docker build -t dashhub:latest .
```
Run the container locally:
```
docker run --rm -p 8080:80 dashhub:latest
```
Access in browser:
```
http://localhost:8080
```
Client-side routing fallback is configured (SPA). For changes, edit `nginx.conf`.

## Architecture
`src/state` contains contexts for auth and data.
`src/pages` holds page-level components (all UI text in pt-BR).
`src/components` re-usable UI building blocks (English comments, pt-BR labels).
`src/router` central route mapping including protected routes wrapper.
`src/components/ConfirmDialog.tsx` implements a promise-based confirmation system (`useConfirm`) used before mutating operations.

## Future Integration Notes
- Replace AuthContext mock with Firebase Auth SDK
- Abstract localStorage to real API layer (REST or GraphQL)
- Enhance permissions / role-based access
- Add tests and ESLint configuration
- Persist confirmation preferences or allow disabling repetitive confirmations per user.

## Branding
Tailwind extended with the Acme brand colors (brand.green, brand.blue, gray.dark, gray.light). Layout uses a minimalist approach.

## Disclaimer
This is a prototype; no real authentication or external redirects executed.
