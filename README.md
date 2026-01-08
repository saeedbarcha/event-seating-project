# Fullstack Event Seating Project

A performant event seating map (Frontend) and robust API (Backend) built with React, Express, and TypeScript.

## Architecture

### Frontend (Client)

- **Tech**: React, Vite, TypeScript.
- **Rendering**: SVG-based map using `react-zoom-pan-pinch` for performant pan/zoom interactions.
- **Optimization**: `React.memo` on individual seats to minimize re-renders. 15,000 seats rendered efficiently.
- **State**: React State + LocalStorage for persistence.

### Backend (Server)

- **Tech**: Express.js, TypeScript.
- **Caching**: **Custom In-Memory LRU Cache** (implemented in `src/lib/cache.ts`).
- **Async Processing**: **Custom In-Memory Job Queue** (implemented in `src/lib/queue.ts`) for non-blocking user creation.
- **Rate Limiting**: **Custom Token Bucket Middleware** (implemented in `src/middleware/rateLimit.ts`).
- **Data**: Mock In-Memory Database (`Map`).

## Usage

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm

### Setup

1. **Install Dependencies**

   ```bash
   # Root directory
   cd event-seating-project

   # Backend
   cd server
   pnpm install

   # Frontend
   cd ../client
   pnpm install
   ```

2. **Run Backend**

   ```bash
   cd server
   pnpm run dev
   # Server runs on http://localhost:3001
   ```

3. **Run Frontend**

   ```bash
   cd client
   pnpm run dev
   # Client runs on http://localhost:5173
   ```

4. **Verify Backend**
   ```bash
   cd server
   chmod +x test-api.sh
   ./test-api.sh
   ```

## Trade-offs

- **In-Memory Storage**: Used for cache, queue, and DB to meet the "take-home" constraint of running easily without external deps like Redis.
- **SVG vs Canvas**: Chosen SVG for accessibility and ease of interaction handling. For >50k seats, Canvas/WebGL would be better, but SVG is sufficient for 15k with optimization.
- **Custom Implementations**: Built custom generic Cache and Queue classes to demonstrate understanding of data structures.

## API Endpoints

- `GET /users/:id`: Get user (Cached).
- `POST /users`: Create user (Async).
- `DELETE /cache`: Clear cache.

### Testing

The project includes unit and component tests.

#### Backend Tests (Jest)

```bash
cd server
npm test
```

Tests cover: `UserService` (Caching, Async) and `UserController`.

#### Frontend Tests (Vitest)

```bash
cd client
npm test
```

Tests cover: `Seat` component interactions and rendering.
