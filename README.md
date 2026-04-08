# Procedure API

REST API untuk menyimpan dan mengelola prosedur (SOP / if-then rules).

**Stack:** HonoJS · Supabase · TypeScript  
**Repo:** https://github.com/wheza99/procedure

## Quick Start

```bash
cp .env.example .env
# Edit .env with your Supabase credentials
npm install
npm run dev
```

Server runs on `http://localhost:4000`

## Supabase Schema

```sql
-- Procedure categories
create table procedure_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Procedures
create table procedures (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category text,
  status text default 'draft' check (status in ('draft','active','archived')),
  steps jsonb default '[]',
  tags text[] default '{}',
  created_by text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
```

## API Endpoints

### Health
```
GET /health
```

### Procedures
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/procedures` | List all (filter: category, status, search, page, limit) |
| GET | `/api/procedures/:id` | Get one |
| POST | `/api/procedures` | Create new |
| PUT | `/api/procedures/:id` | Update |
| DELETE | `/api/procedures/:id` | Delete |
| POST | `/api/procedures/:id/execute` | Execute if-then rules with context |

### Categories
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories` | List all |
| POST | `/api/categories` | Create |
| PUT | `/api/categories/:id` | Update |
| DELETE | `/api/categories/:id` | Delete |

## Procedure Model

```json
{
  "title": "Onboarding Karyawan Baru",
  "description": "SOP untuk onboarding",
  "category": "HR",
  "status": "active",
  "tags": ["hr", "onboarding"],
  "steps": [
    {
      "order": 1,
      "action": "Siapkan laptop",
      "condition": "{{role}} == 'engineer'",
      "result": "Laptop developer spec disiapkan"
    },
    {
      "order": 2,
      "action": "Briefing tim",
      "condition": null,
      "result": "Karyawan baru diperkenalkan ke tim"
    }
  ]
}
```

## Execute Procedure

POST `/api/procedures/:id/execute` dengan body context:

```json
{ "role": "engineer", "department": "tech" }
```

Setiap step dievaluasi: jika `condition` terpenuhi → `result` dieksekusi, jika tidak → `"Skipped"`.

## Docker

```bash
docker-compose up -d
```
