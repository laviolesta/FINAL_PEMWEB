# Task Management REST API

RESTful API untuk mengelola **Project**, **Task**, dan **Label** dengan autentikasi JWT (access + refresh token) dan Prisma ORM.

Proyek ini dibuat untuk **Tugas Project Akhir Backend – Mata Kuliah Pemrograman Web**.

## Fitur Utama

- Arsitektur **MVC** (routes → controllers → Prisma)
- **JWT Authentication** (access token + refresh token)
- **RBAC**: `USER` dan `ADMIN` (admin mewarisi seluruh izin user)
- Proteksi **BOLA** (ownership check: owner atau admin)
- CRUD:
  - Projects
  - Tasks
  - Labels (CRUD label dibatasi untuk ADMIN sebagai demo RBAC)
- List endpoint mendukung:
  - Pagination (`page`, `limit`)
  - Search (`search`)
  - Sorting (`sortBy`, `order`)
  - Filtering (contoh: `status`, `projectId`, `labelId`, date range)
- Middleware:
  - Logger (timestamp, method, URL, status, IP)
  - Validation (Zod)
  - Error handler terpusat (Prisma/JWT/Zod)
- Seeder database (`npm run seed`)
- Siap deploy ke AWS EC2 (PM2 + Nginx)

## Tech Stack

- Node.js v18+
- Express.js
- Prisma ORM
- SQLite (development, juga bisa dipakai production)
- JWT (`jsonwebtoken`)
- Password hashing (`bcrypt`)
- Validation (`zod`)
- CORS, compression, rate limiting

## Struktur Folder

```
prisma/
  migrations/
  schema.prisma
  seed.js
src/
  config/
  controllers/
  middleware/
  routes/
  utils/
  validators/
  app.js
  server.js
.env.example
API-DOCS.md
DEPLOYMENT.md
```

## Menjalankan Lokal

1) Install dependency:

```bash
npm install
```

2) Buat file `.env`:

```bash
cp .env.example .env
```

3) Jalankan migration + generate prisma client:

```bash
npm run prisma:generate
npm run prisma:migrate
```

4) Seed database:

```bash
npm run seed
```

5) Jalankan server:

```bash
npm run dev
```

Health check:

- `GET http://localhost:3000/api/health`

## Dokumentasi

- Dokumentasi endpoint API ada di: **API-DOCS.md**
- Panduan deployment AWS EC2 ada di: **DEPLOYMENT.md**

## Test Credentials (Seeder)

Seeder membuat akun test:

- Admin: `admin@test.com` / `Admin123!@`
- Users: `user1@test.com` / `Password123!` (juga user2..user4)

> Gunakan hanya untuk testing.
