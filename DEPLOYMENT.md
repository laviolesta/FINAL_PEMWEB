# Deployment Guide - AWS EC2 (Ubuntu 22.04) + PM2 + Nginx

Dokumen ini adalah template + panduan langkah demi langkah untuk men-deploy **Task Management API** ke **AWS EC2**.

> Catatan: Isi bagian **Production URL** dan **Detail EC2** setelah instance sudah dibuat.

---

## 1. Repository

- GitHub Repo: `<https://github.com/laviolesta/FINAL_PEMWEB>`

## 2. Production URL

- Base URL: `http://<EC2_PUBLIC_IP>`
- Health Check URL: `http://<EC2_PUBLIC_IP>/api/health`

## 3. Detail EC2

- Instance ID: `<i-...>`
- Instance Type: `t2.micro`
- Region: `<ap-southeast-...>`
- OS: `Ubuntu Server 22.04 LTS`
- Public IPv4: `<...>`
- Public DNS: `<...>`
- Open Ports (Inbound Rules):
  - SSH 22
  - HTTP 80
  - (Opsional) Custom TCP 3000

---

## 4. Pre-Deployment Checklist

- [ ] Semua endpoint berjalan lokal
- [ ] `API-DOCS.md` dan `README.md` lengkap
- [ ] `.env.example` akurat dan `.env` tidak di-commit
- [ ] Prisma schema final, migrations siap
- [ ] Seeder jalan: `npm run seed`

---

## 5. Setup EC2 Instance

### 5.1 SSH ke server

Pada komputer lokal:

```bash
chmod 400 <keypair>.pem
ssh -i <keypair>.pem ubuntu@<EC2_PUBLIC_IP>
```

### 5.2 Update sistem & install tools

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y git nginx
```

### 5.3 Install Node.js 18.x

```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
node -v
npm -v
```

### 5.4 Install PM2

```bash
sudo npm i -g pm2
pm2 -v
```

---

## 6. Deploy Aplikasi

### 6.1 Clone repository

```bash
cd ~
git clone <YOUR_GITHUB_REPO_URL>
cd task-management-api
```

### 6.2 Install dependencies

```bash
npm install
```

> Kenapa tidak `--production`? Karena **Prisma CLI** biasanya ada di `devDependencies` dan dibutuhkan untuk `prisma generate` dan migration.

### 6.3 Buat file `.env` (production)

```bash
cp .env.example .env
nano .env
```

**Wajib isi variabel berikut (tanpa menuliskan nilai di dokumen ini):**

- `NODE_ENV=production`
- `PORT=3000` (atau port lain)
- `DATABASE_URL`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `JWT_REFRESH_SECRET`
- `JWT_REFRESH_EXPIRES_IN`
- `CORS_ORIGIN`

**Catatan keamanan:**
- Gunakan secret minimal 32 karakter.
- Bedakan secret development vs production.

### 6.4 Setup database (Prisma)

```bash
npm run prisma:generate
npm run prisma:migrate:prod
npm run seed
```

Jika menggunakan SQLite di production, pastikan file database dapat ditulis oleh user `ubuntu` (lokasi `prisma/dev.db` atau `prisma/prod.db`).

### 6.5 Jalankan aplikasi dengan PM2

```bash
pm2 start npm --name task-management-api -- start
pm2 status
pm2 logs task-management-api
```

Auto-start saat reboot:

```bash
pm2 startup
# jalankan command yang di-output
pm2 save
```

---

## 7. Konfigurasi Nginx (Reverse Proxy ke Port 3000)

### 7.1 Buat config site

```bash
sudo nano /etc/nginx/sites-available/task-management-api
```

Isi:

```nginx
server {
  listen 80;
  server_name _;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
  }
}
```

### 7.2 Enable site

```bash
sudo ln -s /etc/nginx/sites-available/task-management-api /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

## 8. Verification

### 8.1 Health Check

```bash
curl http://<EC2_PUBLIC_IP>/api/health
```

Harus return HTTP 200 dan payload berisi `status`, `message`, `timestamp`, `uptime`.

### 8.2 Test Auth

1) Login

```bash
curl -X POST http://<EC2_PUBLIC_IP>/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"Admin123!@"}'
```

2) Panggil endpoint protected (contoh `/api/auth/me`) dengan access token.

---

## 9. Monitoring & Maintenance

### 9.1 Monitoring

- Cek status:

```bash
pm2 status
```

- Cek logs:

```bash
pm2 logs task-management-api
```

- Cek Nginx:

```bash
sudo systemctl status nginx
```

### 9.2 Update aplikasi (pull terbaru)

```bash
cd ~/task-management-api
git pull
npm install --production
npm run prisma:migrate:prod
pm2 restart task-management-api
```

---

## 10. Troubleshooting

### 10.1 Port tidak bisa diakses

- Pastikan Security Group inbound membuka:
  - 80 (HTTP)
  - 22 (SSH)
  - 3000 (jika akses langsung tanpa Nginx)

### 10.2 Aplikasi crash

- Lihat logs:

```bash
pm2 logs task-management-api --lines 200
```

### 10.3 Prisma migrate gagal

- Pastikan `.env` ada dan `DATABASE_URL` valid.
- Pastikan file sqlite writable.

---

## 11. Test Credentials

Seeder membuat akun test:

- Admin: `admin@test.com` / `Admin123!@`
- User : `user1@test.com` / `Password123!`

> Credentials untuk testing saja.
