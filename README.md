# todo-sdd-bmad

A fully-featured todo application demonstrating BMAD (Build, Measure, Ask, Decide) product development methodology. This MVP showcases calm task management with focus on accessibility, reliability, and reproducible local execution.

## Overview

**What is todo-sdd-bmad?**

This is a single-user todo application that allows you to create, view, complete, and delete tasks through a calm, accessible interface. The application demonstrates best practices in:

- **Full-stack development**: Next.js with TypeScript, Prisma ORM, and SQLite
- **Quality assurance**: Unit/integration tests (Vitest) and end-to-end testing (Playwright)
- **Accessibility**: WCAG AA compliance with keyboard navigation and screen reader support
- **Local-first development**: Reproducible setup with Docker and clear development documentation

This is a BMAD demonstration artifact for reviewers and future developers to understand the product lifecycle.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (version 20 or higher, LTS recommended)
  - Check: `node --version`
  - Install: [https://nodejs.org/](https://nodejs.org/)
- **pnpm** (package manager, version 8 or higher)
  - Check: `pnpm --version`
  - Install: `npm install -g pnpm` or see [pnpm docs](https://pnpm.io/installation)
- **Docker** (optional, for the reproducible container workflow)
  - Check: `docker --version`
  - Check Compose: `docker compose version`

## Getting Started

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd todo-sdd-bmad
```

### Step 2: Install Dependencies

```bash
pnpm install
```

This installs all required Node.js packages, including Next.js, Prisma, Vitest, and other development tools.

### Step 3: Set Up Environment

Copy the environment template file to create your local configuration:

```bash
cp .env.example .env.local
```

This creates `.env.local` with the database URL pointing to a local SQLite file. **Do not commit `.env.local` to version control** (already in `.gitignore`).

### Step 4: Initialize the Database

Generate Prisma client and run database migrations:

```bash
pnpm run prisma:migrate
```

This command:
- Generates the Prisma client based on your schema
- Creates the SQLite database file at `prisma/dev.db`
- Applies all database migrations
- Seeds initial data if needed

### Step 5: Start the Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. The app will automatically reload as you make changes to the source code.

## Project Structure

Understanding where things are located helps you navigate the codebase:

```
todo-sdd-bmad/
├── src/
│   ├── app/                          # Next.js App Router pages and API routes
│   │   ├── layout.tsx               # Root layout component
│   │   ├── page.tsx                 # Main todo page
│   │   ├── globals.css              # Global styles
│   │   └── api/
│   │       └── todos/               # Todo API endpoints
│   │           ├── route.ts         # GET /api/todos, POST /api/todos
│   │           └── [id]/route.ts    # PUT/DELETE /api/todos/[id]
│   ├── features/
│   │   └── todos/                   # Todo feature domain
│   │       ├── TodoList.tsx         # Main todo list component
│   │       ├── TodoItem.tsx         # Individual task item
│   │       ├── TaskCaptureInput.tsx # Task creation form
│   │       ├── EmptyState.tsx       # No tasks display
│   │       └── TodoListErrorState.tsx # Error display
│   ├── components/
│   │   ├── ui/                      # Shared UI components
│   │   │   ├── Button.tsx           # Reusable button component
│   │   │   └── Input.tsx            # Reusable input component
│   │   └── providers/               # React context providers
│   │       └── SWRProvider.tsx      # SWR data fetching setup
│   ├── hooks/                        # Custom React hooks
│   │   ├── useFetch.ts              # Hook for reading data (SWR-backed)
│   │   └── useMutation.ts           # Hook for mutations (create/update/delete)
│   └── lib/                          # Shared utilities and infrastructure
│       ├── prisma.ts                # Prisma client singleton
│       ├── todoRepository.ts        # Data access layer for todos
│       ├── apiResponse.ts           # Standardized API response helpers
│       └── apiClient.ts             # Frontend API client
├── prisma/
│   ├── schema.prisma                # Database schema definition
│   └── migrations/                  # Database migration files
├── tests/                            # Test suites
│   ├── unit/                        # Unit and integration tests (Vitest)
│   └── e2e/                         # End-to-end tests (Playwright)
├── public/                           # Static assets (images, icons, etc.)
├── .env.example                      # Environment variable template
├── .env.local                        # Local environment (not committed)
├── package.json                      # Project dependencies and scripts
├── tsconfig.json                     # TypeScript configuration
├── next.config.ts                    # Next.js configuration
├── tailwind.config.ts                # Tailwind CSS configuration
└── vitest.config.ts                  # Vitest test configuration
```

**Key Directories:**
- **`src/app`**: Pages and API routes (Next.js App Router)
- **`src/features/todos`**: All todo-related UI and logic
- **`src/components/ui`**: Reusable UI components (Button, Input)
- **`src/lib`**: Shared infrastructure (database, API clients)
- **`prisma/`**: Database schema and migrations
- **`tests/`**: Test suites (unit, integration, e2e)
- **`_bmad-output/`**: Planning and implementation artifacts

## Available Commands

### Development

```bash
pnpm dev
```
Start the development server with hot-reload on localhost:3000. The app automatically refreshes when you modify source files.

### Build & Start

```bash
pnpm build         # Create optimized production build
pnpm start         # Start production server
```

### Testing

```bash
pnpm test          # Run unit and integration tests with Vitest
pnpm test:watch    # Run tests in watch mode (re-runs on file changes)
pnpm test:ui       # Run tests with interactive UI
pnpm test:coverage # Generate code coverage report
pnpm test:e2e      # Run Playwright end-to-end tests (headless Chromium)
```

### Container Workflow

```bash
docker compose up --build -d   # Build and start the production-like stack
docker compose ps              # Check container and health status
docker compose logs -f app     # Follow application logs
docker compose down            # Stop containers
docker compose down -v         # Stop containers and remove SQLite volume
```

### Code Quality

```bash
pnpm lint          # Run ESLint to check code quality
```

### Database

```bash
pnpm run prisma:migrate   # Run migrations and setup database
pnpm run prisma:generate  # Generate Prisma client
```

## Development Workflow

### Running the Application with Docker

1. **Build and start the stack:**
   ```bash
   docker compose up --build -d
   ```

2. **Verify the application is reachable:**
   ```bash
   curl -H "Accept-Version: 1.x" http://localhost:3000/api/todos
   ```
   A successful response returns a JSON envelope with the todo collection.

3. **Inspect logs when something goes wrong:**
   ```bash
   docker compose logs -f app
   ```

4. **Stop the stack:**
   ```bash
   docker compose down
   ```

5. **Reset persisted SQLite data when you need a clean slate:**
   ```bash
   docker compose down -v
   ```

The compose workflow uses `.env.docker` and stores the SQLite database in a named Docker volume mounted at `/app/prisma`, so data survives container restarts without relying on your host `.env.local`.

### Running the Application Locally

1. **Start the development server:**
   ```bash
   pnpm dev
   ```
   The app loads at http://localhost:3000

2. **Make changes:**
   - Edit any file in `src/`
   - Changes auto-reload in the browser (hot-reload)
   - No manual restart needed

3. **Run tests while developing:**
   ```bash
   pnpm test:watch
   ```
   Tests automatically re-run as you modify source files

### Adding a New API Route

1. Create a new file in `src/app/api/` following Next.js conventions
2. Export a handler function (e.g., `export async function GET(request) { }`)
3. Import `todoRepository` from `src/lib/todoRepository.ts` for database access
4. Follow the standardized API response format from `src/lib/apiResponse.ts`

### Adding a New Component

1. Create a `.tsx` file in either:
   - `src/features/todos/` for todo-specific UI
   - `src/components/ui/` for reusable shared components
2. Use the existing components as patterns (Button, Input)
3. Add tests alongside the component: `ComponentName.test.tsx`

### Running Database Migrations

```bash
pnpm run prisma:migrate
```

This command:
- Prompts you to create a migration name (first time only)
- Creates a migration file in `prisma/migrations/`
- Applies the migration to your database

Migrations are **version controlled** so all developers apply the same changes.

## Troubleshooting

### Installation Issues

**Problem: `pnpm: command not found`**
- **Cause**: pnpm is not installed or not in your PATH
- **Solution**: 
  ```bash
  npm install -g pnpm
  ```
  Or follow the [pnpm installation guide](https://pnpm.io/installation)

**Problem: `npm ERR! peer dep missing`**
- **Cause**: Node version mismatch with peer dependencies
- **Solution**: Upgrade to Node.js 20 LTS:
  ```bash
  node --version  # Check current version
  # Visit https://nodejs.org/ for Node 20 LTS
  ```

**Problem: `EACCES: permission denied` when running pnpm**
- **Cause**: Incorrect npm/pnpm permissions
- **Solution**:
  ```bash
  npm cache clean --force
  pnpm install --no-frozen-lockfile
  ```

### Database Issues

**Problem: `Error: Could not find Prisma schema file`**
- **Cause**: Prisma hasn't been initialized or schema path is wrong
- **Solution**:
  ```bash
  pnpm run prisma:generate
  pnpm run prisma:migrate
  ```

**Problem: `SQLITE_CANTOPEN: unable to open database file`**
- **Cause**: Database path doesn't exist or is not writable
- **Solution**:
  1. Check `.env.local` has `DATABASE_URL=file:./prisma/dev.db`
  2. Ensure `prisma/` directory exists
  3. Run: `pnpm run prisma:migrate`

**Problem: `Error: Could not load @prisma/client`**
- **Cause**: Prisma client not generated
- **Solution**:
  ```bash
  pnpm run prisma:generate
  ```

### Development Server Issues

**Problem: `Port 3000 already in use`**
- **Cause**: Another process is running on port 3000
- **Solution**:
  ```bash
  # Kill process on port 3000 (macOS/Linux)
  lsof -ti:3000 | xargs kill -9
  
  # Or use a different port
  PORT=3001 pnpm dev
  ```

**Problem: Changes not reflecting in browser (hot-reload not working)**
- **Cause**: Hot-reload may need a server restart
- **Solution**:
  1. Stop the dev server (Ctrl+C)
  2. Restart: `pnpm dev`
  3. If changes to API routes, definitely restart the server

**Problem: `Error: Cannot find module 'next'`**
- **Cause**: Dependencies not installed
- **Solution**:
  ```bash
  rm -rf node_modules pnpm-lock.yaml
  pnpm install
  ```

### Build Issues

**Problem: `TypeScript error` during build**
- **Cause**: Type errors in your code
- **Solution**:
  ```bash
  pnpm type-check  # Run TypeScript check
  # Review errors and fix type issues
  ```

**Problem: `ESLint error` during build**
- **Cause**: Code style issues detected
- **Solution**:
  ```bash
  pnpm lint
  # Review errors and fix linting issues
  ```

### Common Solutions

If you encounter issues:

1. **Clear cache and reinstall:**
   ```bash
   rm -rf .next node_modules pnpm-lock.yaml
   pnpm install
   pnpm run prisma:generate
   pnpm run prisma:migrate
   ```

2. **Verify your environment:**
   ```bash
   node --version      # Should be 20+
   pnpm --version      # Should be 8+
   npm --version       # Should be 10+
   ```

3. **Check logs for details:**
   - Development server logs appear in your terminal
   - Browser console (F12) shows client-side errors
   - Database errors appear in terminal when running migrations

### Getting Help

- **Architecture Questions:** See `_bmad-output/planning-artifacts/architecture.md`
- **Next.js Docs:** https://nextjs.org/docs
- **Prisma Docs:** https://www.prisma.io/docs
- **Tailwind CSS:** https://tailwindcss.com/docs

## Application Features

### Core Functionality

- ✅ **Create todos**: Add new tasks with keyboard or mouse
- ✅ **View todos**: See all tasks in a calm, organized list
- ✅ **Complete todos**: Mark tasks as done with progress feedback
- ✅ **Delete todos**: Remove tasks you no longer need
- ✅ **Error recovery**: Gracefully handle failures with retry options

### Quality Features

- ✅ **Keyboard accessible**: Full keyboard navigation support
- ✅ **Screen reader friendly**: WCAG AA compliance for assistive technology
- ✅ **Responsive design**: Works on desktop and mobile browsers
- ✅ **Optimistic updates**: Instant feedback while waiting for server
- ✅ **Error handling**: Clear messages when things go wrong

### Developer Features

- ✅ **Hot-reload**: See changes instantly during development
- ✅ **Automated tests**: Unit, integration, and end-to-end test suites
- ✅ **Type safety**: Full TypeScript for reliability
- ✅ **Code quality**: ESLint configuration included
- ✅ **Local database**: SQLite for zero-setup persistence

## Architecture & Technical Details

For detailed architecture decisions, stack justification, and implementation patterns, see:

- **[Architecture Guide](./_bmad-output/planning-artifacts/architecture.md)** - Technical stack, design patterns, and boundaries
- **[Planning Artifacts](./_bmad-output/planning-artifacts/)** - PRD, UX design, and epics
- **[Implementation Artifacts](./_bmad-output/implementation-artifacts/)** - Story details and retrospectives

## Next Steps

1. **Explore the codebase**: Start with `src/app/page.tsx` and follow the component tree
2. **Run tests**: Execute `pnpm test` to see the current test coverage
3. **Review code patterns**: Check `src/features/todos/` for example implementations
4. **Read architecture**: Open `_bmad-output/planning-artifacts/architecture.md` for deep technical context
5. **Start developing**: Create new features following the established patterns

## License

This project is part of the BMAD demonstration. See LICENSE for details.
