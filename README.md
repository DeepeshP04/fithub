# 🏋️ FITHUB

**FITHUB** is a full-stack fitness club and administration platform. It combines a public-facing website with a protected admin portal for managing website content, staff, clients, assessments, memberships, services, facilities, events, and operational settings.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MySQL](https://img.shields.io/badge/MySQL-8+-4479A1?logo=mysql&logoColor=white)](https://www.mysql.com/)

---

## 📖 Overview

The project is split into two applications:

- **Frontend:** A React single-page website and responsive admin dashboard.
- **Backend:** A REST API with authentication, role-based permissions, CSRF protection, uploads, migrations, and MySQL persistence.

The public site presents FITHUB services, facilities, memberships, events, team profiles, testimonials, careers, FAQs, gallery content, and contact information. The admin area provides tools for creating and publishing that content, managing staff and clients, recording assessments, reviewing activity logs, and configuring business settings.

## ✨ Features

- 🌐 Public fitness club website
- 🔐 Secure admin authentication and session management
- 🛡️ Role and permission-based access control
- 📝 Service, facility, membership, event, FAQ, and career management
- 👥 Staff and client management
- 🧾 Client assessments and exercise library
- 📊 Admin dashboard and activity logging
- 🖼️ Local or Cloudinary image uploads
- 📱 Responsive interface
- 🗄️ SQL migrations and system-data bootstrapping
- 🍪 CSRF protection and HTTP security headers

## 🧰 Tech Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | Component-based user interface |
| React Router 7 | Public and admin route management |
| Vite 8 | Development server and production builds |
| Lucide React | Interface icons |
| CSS | Component and responsive styling |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express 5 | REST API and middleware |
| MySQL 8 / compatible SQL servers | Application data storage |
| mysql2 | Database connection pooling |
| JWT | Secure session verification |
| bcryptjs | Password hashing |
| Zod | Request and payload validation |
| Helmet | Security headers |
| CORS | Cross-origin request controls |
| Multer | Upload request handling |
| Cloudinary | Optional cloud image storage |

## 📁 Project Structure

```text
fithub/
├── frontend/
│   ├── public/               # Static public assets
│   ├── src/
│   │   ├── components/       # Shared and admin components
│   │   ├── contexts/         # Public application state
│   │   ├── pages/            # Public and admin pages
│   │   ├── data/             # Static/supporting content
│   │   └── lib/              # API client
│   ├── package.json
│   └── vite.config.js
└── backend/
    ├── server.js             # API process entry point
    ├── src/
    │   ├── config/           # Database and entity configuration
    │   ├── middleware/       # Authentication and CSRF middleware
    │   ├── migrations/       # Incremental SQL migrations
    │   ├── routes/           # Public and admin API routes
    │   ├── scripts/          # Database setup and founder creation
    │   ├── services/         # Database and domain services
    │   ├── utils/            # Shared utilities
    │   └── validators/       # Request validation
    └── package.json
```

## 🚀 Getting Started

### Prerequisites

- Node.js 20 or newer
- npm
- MySQL 8 or a compatible MySQL service
- A modern web browser

### 1. Clone the repository

```bash
git clone https://github.com/DeepeshP04/fithub.git
cd fithub
```

### 2. Configure the backend

```bash
cd backend
npm install
cp .env.example .env
```

For Windows Command Prompt, use:

```bat
copy .env.example .env
```

Update `backend/.env` with the local database and application settings:

| Variable | Description | Example |
|---|---|---|
| `NODE_ENV` | Runtime environment | `development` |
| `PORT` | API server port | `4000` |
| `FRONTEND_ORIGIN` | Allowed frontend origin(s), separated by commas | `http://localhost:5173` |
| `PUBLIC_API_URL` | Public backend URL used for upload links | `http://localhost:4000` |
| `MYSQL_HOST` | MySQL host | `127.0.0.1` |
| `MYSQL_PORT` | MySQL port | `3306` |
| `MYSQL_USER` | Database user | `fithub_app` |
| `MYSQL_PASSWORD` | Database password | — |
| `MYSQL_DATABASE` | Database name | `fithub` |
| `JWT_SECRET` | Random secret with at least 32 characters | — |
| `COOKIE_DOMAIN` | Optional cookie domain | — |
| `COOKIE_SAME_SITE` | Cookie policy | `strict` |
| `STORAGE_DRIVER` | Upload storage mode: `local` or `cloudinary` | `local` |
| `UPLOADS_DIR` | Local upload directory | `./uploads` |
| `CLOUDINARY_URL` | Cloudinary connection URL when cloud storage is enabled | — |

Generate a suitable JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 3. Initialize MySQL

Create the database and application user, then initialize the schema:

```sql
CREATE DATABASE fithub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'fithub_app'@'localhost' IDENTIFIED BY 'your-secure-password';
GRANT ALL PRIVILEGES ON fithub.* TO 'fithub_app'@'localhost';
FLUSH PRIVILEGES;
```

Apply the schema, migrations, and seed data:

```bash
npm run db:init
```

Create the initial founder account interactively:

```bash
npm run create-founder
```

> The founder password setup requires an interactive terminal and requires at least 12 characters.

### 4. Start the backend

```bash
npm run dev
```

The API will be available at `http://localhost:4000`.

Health check:

```bash
curl http://localhost:4000/api/health
```

### 5. Configure and start the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend is available at `http://localhost:5173`. The Vite development server proxies `/api` and `/uploads` to `http://127.0.0.1:4000`.

For deployments on a separate domain, optionally set:

```env
VITE_API_URL=https://api.example.com
```

## 🔧 Available Scripts

### Frontend

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build in `frontend/dist` |
| `npm run preview` | Preview the production build locally |

### Backend

| Command | Description |
|---|---|
| `npm run dev` | Start the API with Node.js watch mode |
| `npm start` | Start the API |
| `npm run db:init` | Create the schema, apply migrations, and seed system data |
| `npm run db:migrate` | Apply pending database migrations |
| `npm run create-founder` | Create the initial founder account |
| `npm test` | Run the backend test suite |

## 🗄️ Database

The database layer includes tables for:

- Roles, permissions, and administrator sessions
- Staff profiles and staff permissions
- Services and facilities
- Memberships and gallery content
- Events, team members, testimonials, and FAQs
- Career listings and contact submissions
- Client records, assessments, and exercise library
- Business settings and activity logs

Database changes are managed through SQL migrations in `backend/src/migrations/`. Run `npm run db:migrate` after pulling migration updates.

## 🔌 API

The API is organized into public and protected route groups:

| Route prefix | Access |
|---|---|
| `/api/health` | Public health check |
| `/api/auth` | Authentication |
| `/api/public` | Public website content |
| `/api/admin` | Protected administration and content |
| `/api/admin-users` | Protected administrator management |
| `/api/permissions` | Protected role and permission management |
| `/api/activity-logs` | Protected activity history |
| `/api/uploads` | Protected upload management |

Admin requests require an authenticated session and CSRF token. CORS accepts origins configured with `FRONTEND_ORIGIN`; it also includes the application defaults.

## 🌍 Deployment

### Frontend

The `frontend/vercel.json` configuration rewrites all application routes to `/`, supporting React Router client-side routes on Vite/Vercel deployments.

Build and deploy `frontend` with:

```bash
cd frontend
npm install
npm run build
```

Set `VITE_API_URL` to the deployed backend origin if the frontend and API use separate domains.

### Backend

Deploy `backend` as a Node.js application:

```bash
cd backend
npm install
npm start
```

Before startup, configure the same environment variables listed above and provide a reachable MySQL/TiDB-compatible database. The database connection enables TLS with a minimum TLS 1.2 requirement.

For local Cloudinary uploads, set `STORAGE_DRIVER=cloudinary` and `CLOUDINARY_URL` to a valid Cloudinary URL.

## 🧪 Testing

Run backend tests from the backend directory:

```bash
cd backend
npm test
```

Use the frontend production build as the primary client compilation check:

```bash
cd frontend
npm run build
```