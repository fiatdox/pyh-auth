# Auth Service

Authentication API service สำหรับระบบภายในองค์กร พัฒนาด้วย [Bun](https://bun.sh) + [Elysia](https://elysiajs.com)

## Tech Stack

- **Runtime:** Bun
- **Framework:** Elysia
- **Database:** MySQL (HRIS, HOS), PostgreSQL (CORE_KON)
- **Auth:** JWT (2 ชั่วโมง)
- **Password hashing:** bcrypt (HRIS), MD5 (HOS), Argon2id (CORE_KON)

## API Endpoints

### Authentication

| Method | Path | ระบบ | Body |
|--------|------|------|------|
| POST | `/auth/login/hos` | HOS | `loginname`, `password` |
| POST | `/auth/login/hris` | HRIS | `username`, `password` |
| POST | `/auth/login/core-kon` | CORE_KON | `username`, `password` |
| POST | `/auth/change-password/core-kon` | CORE_KON | `id`, `old_password`, `new_password` |

### ตัวอย่าง Response

**POST /auth/login/core-kon**
```json
{
  "success": true,
  "token": "<jwt>",
  "weak": true,
  "data": {
    "id": 1,
    "username": "john",
    "name": "นายจอห์น ดอย",
    "mission_name": "...",
    "major_name": "...",
    "position_name": "..."
  }
}
```
> `weak: true` หมายความว่ารหัสผ่านปัจจุบันตรงกับเลขบัตรประชาชน (ควรแจ้งให้ผู้ใช้เปลี่ยน)

**POST /auth/change-password/core-kon** (ต้องแนบ `Authorization: Bearer <token>`)
```json
{
  "id": 1,
  "old_password": "...",
  "new_password": "..."
}
```

## Environment Variables

```env
# JWT
JWT_SECRET=

# HRIS (MySQL)
HRIS_HOST=
HRIS_PORT=3306
HRIS_USER=
HRIS_PASSWORD=
HRIS_NAME=

# HOS (MySQL)
HOS_HOST=
HOS_PORT=3306
HOS_USER=
HOS_PASSWORD=
HOS_NAME=

# CORE_KON (PostgreSQL)
CORE_KON_HOST=
CORE_KON_PORT=5432
CORE_KON_USER=
CORE_KON_PASSWORD=
CORE_KON_DB_NAME=
CORE_KON_SCHEMA=

# CORS (comma-separated)
CORS_ORIGINS=http://localhost:3000
```

## Middlewares

| Middleware | หน้าที่ |
|-----------|---------|
| `loggerMiddleware` | Log request/response พร้อมสีและเวลา |
| `securityMiddleware` | เพิ่ม security headers (CSP, X-Frame-Options, XSS Protection ฯลฯ) |
| `corsMiddleware` | กำหนด CORS origins จาก `CORS_ORIGINS` env |
| `authMiddleware` | ตรวจสอบ JWT Bearer token |
| `rateLimit` | จำกัด 50 requests/นาที ต่อ IP |

## Development

```bash
bun run dev
```

Server จะรันที่ `http://localhost:4000`
