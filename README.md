# Team Task Manager

A full-stack web app for managing projects, assigning tasks, and tracking progress with role-based access control.

## Live Demo
- **Frontend:** `<your-frontend-railway-url>`
- **Backend API:** `<your-backend-railway-url>`

## Features
- **Authentication** — JWT-based signup/login
- **Projects** — Create, update, delete projects; invite/remove members
- **Role-Based Access** — Admin (full control) / Member (view & update tasks)
- **Tasks** — Create, assign, update status, set priority & due dates
- **Kanban Board** — Visual task board with Todo / In Progress / Done columns
- **Dashboard** — Stats overview (todo, in progress, done, overdue) + recent tasks
- **Overdue Detection** — Tasks past due date are highlighted

## Tech Stack
| Layer | Tech |
|-------|------|
| Frontend | React 18, Vite, React Router, Axios |
| Backend | Node.js, Express |
| Database | PostgreSQL |
| Auth | JWT + bcrypt |
| Deployment | Railway |

## Local Development

### Prerequisites
- Node.js 18+
- PostgreSQL database

### Backend Setup
```bash
cd backend
cp .env.example .env
# Fill in DATABASE_URL and JWT_SECRET in .env
npm install
npm start
```

### Frontend Setup
```bash
cd frontend
cp .env.example .env
# Set VITE_API_URL to your backend URL
npm install
npm run dev
```

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login, returns JWT |

### Projects
| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| GET | `/api/projects` | List user's projects | Any |
| POST | `/api/projects` | Create project | Any |
| GET | `/api/projects/:id` | Get project + members | Member+ |
| PUT | `/api/projects/:id` | Update project | Admin |
| DELETE | `/api/projects/:id` | Delete project | Admin |
| POST | `/api/projects/:id/members` | Add member by email | Admin |
| DELETE | `/api/projects/:id/members/:userId` | Remove member | Admin |

### Tasks
| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| GET | `/api/projects/:id/tasks` | List tasks | Member+ |
| POST | `/api/projects/:id/tasks` | Create task | Member+ |
| PUT | `/api/projects/:id/tasks/:taskId` | Update task | Member+ |
| DELETE | `/api/projects/:id/tasks/:taskId` | Delete task | Admin |
| GET | `/api/dashboard/dashboard` | Dashboard stats | Any |

## Deployment on Railway

### Backend
1. Create a new Railway project
2. Add a **PostgreSQL** plugin — Railway auto-sets `DATABASE_URL`
3. Deploy the `backend/` folder
4. Set environment variables:
   - `JWT_SECRET` — any long random string
   - `NODE_ENV` — `production`

### Frontend
1. Create another Railway service
2. Deploy the `frontend/` folder
3. Set environment variable:
   - `VITE_API_URL` — your backend Railway URL + `/api`

## Database Schema

```sql
users (id, name, email, password, created_at)
projects (id, name, description, owner_id, created_at)
project_members (id, project_id, user_id, role)  -- role: admin | member
tasks (id, title, description, status, priority, due_date, project_id, assignee_id, created_by, created_at)
```

## Role-Based Access Control

| Action | Admin | Member |
|--------|-------|--------|
| Create/Edit/Delete project | ✅ | ❌ |
| Add/Remove members | ✅ | ❌ |
| Create/Edit tasks | ✅ | ✅ |
| Delete tasks | ✅ | ❌ |
| Update task status | ✅ | ✅ |
