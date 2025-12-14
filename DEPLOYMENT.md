# Deployment Documentation – FINAL PEMWEB

## Repository

GitHub Repository:
[https://github.com/laviolesta/FINAL_PEMWEB](https://github.com/laviolesta/FINAL_PEMWEB)

---

## Production Information

**Base URL (Production):**
[http://34.207.79.207:3000](http://34.207.79.207:3000)

**Health Check Endpoint:**
GET [http://34.207.79.207:3000/health](http://34.207.79.207:3000/health)

Response example:

```json
{
  "status": "ok",
  "message": "API is running",
  "timestamp": "2025-01-15T08:12:33.123Z",
  "uptime": 123.45
}
```

---

## AWS EC2 Details

| Item                | Value                                   |
| ------------------- | --------------------------------------- |
| Instance ID         | i-0657e0955bea9325d                     |
| Instance Type       | t2.micro                                |
| Operating System    | Ubuntu Server 22.04 LTS                 |
| Region              | us-east-1 (United States – N. Virginia) |
| Availability Zone   | us-east-1c                              |
| Public IPv4 Address | 34.207.79.207                           |

---

## Deployment Architecture

* Platform: AWS EC2 (AWS Academy Learner Lab)
* Runtime: Node.js v18+
* Framework: Express.js
* Database: SQLite (Production)
* ORM: Prisma
* Process Manager: PM2
* Access Method: EC2 Instance Connect & SSH

---

## Environment Variables (Production)

> **Note:** File `.env` tidak di-commit ke repository.

Environment variables yang digunakan:

```env
NODE_ENV
PORT
DATABASE_URL
JWT_SECRET
JWT_EXPIRES_IN
JWT_REFRESH_SECRET
JWT_REFRESH_EXPIRES_IN
```

---

## Database Configuration

* Database production menggunakan **SQLite**.
* Path database:

```env
DATABASE_URL="file:./prisma/prod.db"
```

### Prisma Setup Commands

```bash
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
```

Catatan:

* Enum tidak digunakan secara native karena SQLite tidak mendukung enum.
* Role dan status diimplementasikan sebagai `String` dengan validasi di application layer (Joi/Zod).

---

## Deployment Steps (Step-by-Step)

### 1. Launch EC2 Instance

* OS: Ubuntu Server 22.04 LTS
* Instance Type: t2.micro
* Storage: 8 GB
* Security Group membuka port:

  * SSH (22)
  * HTTP (80)
  * Application Port (3000)

### 2. Connect to EC2

Menggunakan **EC2 Instance Connect (Browser)** atau SSH.

### 3. Server Setup

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y git curl
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
```

### 4. Clone Repository

```bash
git clone https://github.com/laviolesta/FINAL_PEMWEB.git
cd FINAL_PEMWEB
```

### 5. Install Dependencies

```bash
npm install
```

### 6. Configure Environment

```bash
nano .env
```

Isi environment production sesuai konfigurasi.

### 7. Setup Database

```bash
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
```

### 8. Run Application with PM2

```bash
pm2 start src/server.js --name final-pemweb
pm2 save
pm2 startup
```

---

## Application Verification

Checklist verifikasi setelah deployment:

* [x] Health endpoint dapat diakses
* [x] API base URL merespons
* [x] Authentication (register, login, refresh, me)
* [x] CRUD semua resource
* [x] Pagination, filtering, sorting
* [x] Role-based authorization
* [x] Ownership validation

---

## PM2 Management Commands

```bash
pm2 status
pm2 logs final-pemweb
pm2 restart final-pemweb
pm2 delete final-pemweb
```

---

## Monitoring & Maintenance

* Monitor aplikasi menggunakan `pm2 status`
* Cek log menggunakan `pm2 logs`
* Update aplikasi:

```bash
git pull origin main
npm install
npx prisma migrate deploy
pm2 restart final-pemweb
```

---

## Test Credentials (For Evaluation Only)

**Admin Account**

* Email: [admin@test.com](mailto:admin@test.com)
* Password: admin123

**User Account**

* Email: [user@test.com](mailto:user@test.com)
* Password: user123

> Credentials hanya untuk keperluan testing dan evaluasi.
