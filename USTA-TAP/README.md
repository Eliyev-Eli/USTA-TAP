# USTA TAP — Full Stack Marketplace

USTA TAP connects customers with service professionals across Azerbaijan. This repository is a complete development MVP foundation with a React client, Express API and PostgreSQL database.

## Stack
- React 18, Vite, React Router
- Tailwind CSS + custom responsive CSS
- Node.js, Express
- PostgreSQL + Prisma ORM
- JWT stored in HttpOnly cookies
- Zod validation, Helmet, CORS, rate limiting
- Multer image upload (local development storage)

## Requirements
- Node.js 20+
- PostgreSQL 15+
- npm

## Setup on Windows 11

### A. Database
Create a PostgreSQL database named `usta_tap`.

### B. Backend
Open a terminal in the project folder:
```powershell
cd backend
npm install
Copy-Item .env.example .env
```
Open `backend/.env` and set your own PostgreSQL password and a random JWT secret (minimum 32 characters):
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/usta_tap?schema=public"
JWT_SECRET=put_a_long_random_secret_here_at_least_32_characters
```
Then run:
```powershell
npx prisma generate
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```
Health check: http://localhost:5000/api/health

### C. Frontend
Open a second terminal:
```powershell
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## Seed accounts
Admin:
- `admin@ustatap.az`
- `Admin12345!`

Demo master accounts:
- `kamran@ustatap.az`
- `ramin@ustatap.az`
- `elvin@ustatap.az`

Demo master password: `UstaTap123!`

Change all seeded passwords and secrets before public deployment.

## Implemented modules
- Public home page and service categories
- Master directory with text, city and category filters
- Master detail page and portfolio gallery
- Customer and master registration/login/logout
- HttpOnly JWT cookie authentication
- Customer service request creation and request history
- Master request acceptance, rejection and completion
- Master profile editor
- Portfolio image upload/delete (JPG, PNG, WEBP; 5 MB max)
- Customer reviews (only after a completed service request)
- Rating aggregation
- Admin dashboard and statistics
- Admin user activation/deactivation
- Master verification
- Category creation/deletion
- Request and review moderation
- Responsive desktop/tablet/mobile UI

## API overview
- `GET /api/health`
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET /api/categories`, `GET /api/masters`, `GET /api/masters/:id`
- `POST /api/requests`, `GET /api/requests/mine`, `PATCH /api/requests/:id/status`
- `PATCH /api/profile`, `POST /api/profile/avatar`
- `GET/PATCH /api/master/profile`
- `POST/DELETE /api/master/portfolio`
- `POST /api/masters/:id/reviews`
- Admin endpoints under `/api/admin/*`

## Before production
This is a feature-complete learning/development MVP, not a certified production service. For a public launch:
1. Use HTTPS and secure cookie settings; review same-site strategy for your domain.
2. Replace local `uploads/` storage with S3-compatible or Cloudinary storage and add image moderation.
3. Implement email verification, password reset and notification delivery.
4. Add automated unit/integration/e2e tests and run security review.
5. Add audit logs, backups, monitoring, pagination limits and database indexes.
6. Add abuse reporting, privacy policy, terms, consent and operational support.
7. Rotate demo account passwords and all secrets.
