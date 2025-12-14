# API Documentation - Task Management API

## Base URL

- Local: `http://localhost:3000`
- Production: `http://<EC2_PUBLIC_IP>` atau domain (jika ada)

Semua endpoint berada di bawah prefix: `/api`

---

## Authentication

### Authorization Header

Untuk endpoint yang membutuhkan autentikasi, gunakan header:

```
Authorization: Bearer <accessToken>
```

### Token Strategy

- **Access Token**: durasi pendek (default `15m` via `JWT_EXPIRES_IN`)
- **Refresh Token**: durasi panjang (default `7d` via `JWT_REFRESH_EXPIRES_IN`)
- Payload token berisi: `userId`, `role`, `timestamp`

### Roles (RBAC)

- `USER`
- `ADMIN` (mewarisi permission `USER`)

---

## Standard Response Format

### Success

```json
{
  "success": true,
  "message": "Descriptive message",
  "data": {}
}
```

Untuk list endpoint akan ada `pagination`:

```json
{
  "success": true,
  "message": "...",
  "data": [],
  "pagination": {
    "totalRecords": 100,
    "totalPages": 10,
    "currentPage": 1,
    "limit": 10
  }
}
```

### Error

```json
{
  "success": false,
  "message": "Error message",
  "errors": [
    { "path": ["field"], "message": "..." }
  ]
}
```

---

## Health Check

### `GET /api/health`

Public endpoint (tanpa auth).

**Response 200**

```json
{
  "success": true,
  "status": "healthy",
  "message": "API is running",
  "timestamp": "2025-12-14T00:00:00.000Z",
  "uptime": 123.45
}
```

---

## Auth Endpoints

### 1) Register

**POST** `/api/auth/register`

Body:

```json
{
  "email": "user@example.com",
  "name": "User Name",
  "password": "Password123!"
}
```

Password policy:
- minimal 8 karakter
- harus mengandung: huruf besar, huruf kecil, angka, dan simbol

Response:
- `201 Created` jika berhasil
- `409 Conflict` jika email sudah terdaftar

---

### 2) Login

**POST** `/api/auth/login`

Body:

```json
{
  "email": "user1@test.com",
  "password": "Password123!"
}
```

Response `200 OK`:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "...",
    "refreshToken": "..."
  }
}
```

---

### 3) Refresh Token

**POST** `/api/auth/refresh`

Body:

```json
{
  "refreshToken": "..."
}
```

Response `200 OK`:

```json
{
  "success": true,
  "message": "Token refreshed",
  "data": {
    "accessToken": "...",
    "refreshToken": "..."
  }
}
```

Catatan:
- Refresh token **di-rotate**: token lama direvoke, token baru diberikan.

---

### 4) Current User

**GET** `/api/auth/me`

Auth: **Required**

Response `200 OK`:

```json
{
  "success": true,
  "message": "Current user profile",
  "data": {
    "id": 1,
    "email": "user1@test.com",
    "name": "User One",
    "role": "USER"
  }
}
```

---

## Project Endpoints

Auth untuk semua endpoint project: **Required**

### List Projects

**GET** `/api/projects`

Query params:
- `page` (default 1)
- `limit` (default 10, max 50)
- `search` (search pada `name` dan `description`)
- `sortBy` (allowed: `createdAt`, `id`, `name`)
- `order` (`asc` / `desc`, default `asc`)
- `from` / `to` (opsional, filter date range pada `createdAt` ISO string)
- `ownerId` (opsional, **hanya untuk ADMIN**)

### Get Project Detail

**GET** `/api/projects/:id`

- Owner atau ADMIN
- Include tasks + labels

### Create Project

**POST** `/api/projects`

Body:

```json
{
  "name": "My Project",
  "description": "Optional"
}
```

### Update Project

**PUT/PATCH** `/api/projects/:id`

Owner atau ADMIN

### Delete Project

**DELETE** `/api/projects/:id`

Owner atau ADMIN

---

## Task Endpoints

Auth: **Required**

### Global List Tasks

**GET** `/api/tasks`

Query params:
- `page`, `limit`, `search`, `sortBy`, `order`
- `status` (`TODO` | `IN_PROGRESS` | `DONE`)
- `projectId`
- `labelId`
- `from` / `to` (createdAt date range)

### Get Task Detail

**GET** `/api/tasks/:id`

- Owner atau ADMIN
- Include `project` dan `labels`

### Create Task (Direct)

**POST** `/api/tasks`

Body:

```json
{
  "projectId": 1,
  "title": "Implement auth",
  "description": "Optional",
  "status": "TODO"
}
```

### Create Task (Nested)

**POST** `/api/projects/:projectId/tasks`

Body:

```json
{
  "title": "Task title",
  "description": "...",
  "status": "IN_PROGRESS"
}
```

### List Tasks by Project (Nested)

**GET** `/api/projects/:projectId/tasks`

Query params:
- `page`, `limit`, `search`, `sortBy`, `order`
- `status`

### Update Task

**PUT/PATCH** `/api/tasks/:id`

Owner atau ADMIN

### Delete Task

**DELETE** `/api/tasks/:id`

Owner atau ADMIN

---

## Label Endpoints

Auth: **Required**

### List Labels

**GET** `/api/labels`

Query params:
- `page`, `limit`, `search`, `sortBy`, `order`

### Label Detail

**GET** `/api/labels/:id`

### Create / Update / Delete Label

- **POST** `/api/labels` (**ADMIN only**)
- **PUT/PATCH** `/api/labels/:id` (**ADMIN only**)
- **DELETE** `/api/labels/:id` (**ADMIN only**)

### Attach Label to Task

**POST** `/api/tasks/:taskId/labels/:labelId`

- Owner task atau ADMIN

### Detach Label from Task

**DELETE** `/api/tasks/:taskId/labels/:labelId`

- Owner task atau ADMIN

---

## HTTP Status Code Summary

- `200 OK` - GET/PUT/PATCH sukses
- `201 Created` - POST sukses
- `204 No Content` - DELETE sukses
- `400 Bad Request` - validation error
- `401 Unauthorized` - token missing/invalid
- `403 Forbidden` - permission kurang / bukan owner
- `404 Not Found` - resource tidak ditemukan
- `409 Conflict` - duplikasi (unique constraint)
- `500 Internal Server Error` - server error
