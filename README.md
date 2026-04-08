# Procedure API

REST API untuk menyimpan dan mengelola prosedur (SOP / if-then rules).

## Tech Stack

- **HonoJS** - Fast web framework
- **Supabase** - Backend as a service (PostgreSQL)
- **TypeScript** - Type-safe JavaScript
- **Node.js** - Runtime environment

## Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env with your Supabase credentials
```

## Environment Variables

```env
PORT=4000
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-key
```

## Running

```bash
# Development mode with hot reload
npm run dev

# Production mode
npm run build
npm start

# Using Docker
docker-compose up
```

## API Documentation

### Base URL

```
http://localhost:4000
```

### Health Check

#### GET /

Check API status.

**Response:**
```json
{
  "status": "ok",
  "message": "Procedure API is running",
  "version": "1.0.0",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

#### GET /health

Health check endpoint with uptime.

**Response:**
```json
{
  "status": "healthy",
  "uptime": 123.456,
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## Procedures

### Procedure Model

```typescript
{
  id: string;
  title: string;
  description?: string;
  category?: string;
  status: 'draft' | 'active' | 'archived';
  steps: {
    order: number;
    action: string;
    condition?: string;
    result?: string;
  }[];
  tags: string[];
  created_at: string;
  updated_at: string;
  created_by?: string;
}
```

### GET /api/procedures

List all procedures with filtering and pagination.

**Query Parameters:**
- `category` (optional) - Filter by category
- `status` (optional) - Filter by status (draft/active/archived)
- `search` (optional) - Search in title and description
- `page` (optional) - Page number (default: 1)
- `limit` (optional) - Items per page (default: 10)

**Example:**
```bash
curl "http://localhost:4000/api/procedures?status=active&page=1&limit=10"
```

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Onboarding New Employee",
      "description": "Standard onboarding procedure",
      "category": "HR",
      "status": "active",
      "steps": [...],
      "tags": ["onboarding", "hr"],
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z",
      "created_by": "user-123"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

### GET /api/procedures/:id

Get a single procedure by ID.

**Example:**
```bash
curl "http://localhost:4000/api/procedures/uuid"
```

**Response:**
```json
{
  "data": {
    "id": "uuid",
    "title": "Onboarding New Employee",
    ...
  }
}
```

### POST /api/procedures

Create a new procedure.

**Body:**
```json
{
  "title": "Onboarding New Employee",
  "description": "Standard onboarding procedure",
  "category": "HR",
  "status": "active",
  "steps": [
    {
      "order": 1,
      "action": "Create email account",
      "condition": "context.department === 'IT'",
      "result": "Email account created"
    },
    {
      "order": 2,
      "action": "Assign laptop",
      "result": "Laptop assigned"
    }
  ],
  "tags": ["onboarding", "hr"],
  "created_by": "user-123"
}
```

**Example:**
```bash
curl -X POST "http://localhost:4000/api/procedures" \
  -H "Content-Type: application/json" \
  -d @procedure.json
```

**Response:**
```json
{
  "data": {
    "id": "uuid",
    "title": "Onboarding New Employee",
    ...
  }
}
```

### PUT /api/procedures/:id

Update an existing procedure.

**Body:**
```json
{
  "title": "Updated Title",
  "status": "active",
  "steps": [...]
}
```

**Example:**
```bash
curl -X PUT "http://localhost:4000/api/procedures/uuid" \
  -H "Content-Type: application/json" \
  -d @update.json
```

**Response:**
```json
{
  "data": {
    "id": "uuid",
    "title": "Updated Title",
    ...
  }
}
```

### DELETE /api/procedures/:id

Delete a procedure.

**Example:**
```bash
curl -X DELETE "http://localhost:4000/api/procedures/uuid"
```

**Response:**
```json
{
  "message": "Procedure deleted successfully"
}
```

### POST /api/procedures/:id/execute

Execute if-then rules in procedure steps.

**Body:**
```json
{
  "context": {
    "department": "IT",
    "role": "Developer",
    "seniority": "Senior"
  }
}
```

**Example:**
```bash
curl -X POST "http://localhost:4000/api/procedures/uuid/execute" \
  -H "Content-Type: application/json" \
  -d @context.json
```

**Response:**
```json
{
  "procedureId": "uuid",
  "title": "Onboarding New Employee",
  "executionResults": [
    {
      "order": 1,
      "action": "Create email account",
      "condition": "context.department === 'IT'",
      "conditionMet": true,
      "executed": true,
      "result": "Email account created"
    },
    {
      "order": 2,
      "action": "Assign laptop",
      "executed": true,
      "result": "Laptop assigned"
    }
  ],
  "finalContext": {
    "department": "IT",
    "role": "Developer",
    "seniority": "Senior",
    "step_1": "Email account created",
    "step_2": "Laptop assigned"
  },
  "executedAt": "2024-01-01T00:00:00.000Z"
}
```

**Condition Syntax:**
- Use `context.field` to reference context values
- Supported operators: `===`, `!==`, `>`, `<`, `>=`, `<=`, `&&`, `||`
- Examples:
  - `context.department === 'IT'`
  - `context.seniority === 'Senior' && context.role === 'Developer'`
  - `context.salary > 50000`

---

## Categories

### Category Model

```typescript
{
  id: string;
  name: string;
  description?: string;
  color?: string;
  icon?: string;
  created_at: string;
  updated_at: string;
}
```

### GET /api/categories

List all categories.

**Example:**
```bash
curl "http://localhost:4000/api/categories"
```

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "HR",
      "description": "Human Resources procedures",
      "color": "#FF5733",
      "icon": "users",
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### GET /api/categories/:id

Get a single category by ID.

**Example:**
```bash
curl "http://localhost:4000/api/categories/uuid"
```

**Response:**
```json
{
  "data": {
    "id": "uuid",
    "name": "HR",
    ...
  }
}
```

### POST /api/categories

Create a new category.

**Body:**
```json
{
  "name": "IT",
  "description": "Information Technology procedures",
  "color": "#3366FF",
  "icon": "server"
}
```

**Example:**
```bash
curl -X POST "http://localhost:4000/api/categories" \
  -H "Content-Type: application/json" \
  -d @category.json
```

**Response:**
```json
{
  "data": {
    "id": "uuid",
    "name": "IT",
    ...
  }
}
```

### PUT /api/categories/:id

Update an existing category.

**Body:**
```json
{
  "name": "Updated Category Name",
  "color": "#00FF00"
}
```

**Example:**
```bash
curl -X PUT "http://localhost:4000/api/categories/uuid" \
  -H "Content-Type: application/json" \
  -d @update.json
```

**Response:**
```json
{
  "data": {
    "id": "uuid",
    "name": "Updated Category Name",
    ...
  }
}
```

### DELETE /api/categories/:id

Delete a category.

**Note:** Cannot delete a category that is being used by procedures.

**Example:**
```bash
curl -X DELETE "http://localhost:4000/api/categories/uuid"
```

**Response:**
```json
{
  "message": "Category deleted successfully"
}
```

---

## Database Schema

### procedures table

```sql
CREATE TABLE procedures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'archived')),
  steps JSONB DEFAULT '[]',
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by TEXT
);

CREATE INDEX idx_procedures_status ON procedures(status);
CREATE INDEX idx_procedures_category ON procedures(category);
CREATE INDEX idx_procedures_created_at ON procedures(created_at DESC);
```

### categories table

```sql
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  color TEXT,
  icon TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## Error Responses

All endpoints return errors in the following format:

```json
{
  "error": "Error message here"
}
```

**Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `404` - Not Found
- `500` - Internal Server Error

---

## Development

```bash
# Watch mode with tsx
npm run dev

# Build TypeScript
npm run build

# Start production server
npm start
```

## Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

---

## License

MIT
