# Apex EMS — Backend

## Setup

### 1. Install dependencies
```
npm install
```

### 2. Configure .env
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/apex_ems
JWT_SECRET=your_secret_key_here
JWT_EXPIRES_IN=7d
```

### 3. Clear DB & create welcome notification
```
node seed.js
```

### 4. Create Admin account (interactive)
```
node createAdmin.js
```

### 5. Start server
```
npm run dev       # development (nodemon)
npm start         # production
```

---

## API Endpoints

| Method | Route | Access |
|--------|-------|--------|
| POST | /api/auth/login | Public |
| GET | /api/auth/me | Protected |
| PUT | /api/auth/profile | Protected |
| GET | /api/employees | Protected |
| POST | /api/employees | Admin |
| GET | /api/employees/:id | Admin |
| PUT | /api/employees/:id | Admin |
| DELETE | /api/employees/:id | Admin |
| PATCH | /api/employees/:id/rating | Admin |
| PATCH | /api/employees/:id/status | Admin |
| GET | /api/tasks | Protected |
| POST | /api/tasks | Admin |
| PUT | /api/tasks/:id | Admin |
| PATCH | /api/tasks/:id/status | Protected |
| DELETE | /api/tasks/:id | Admin |
| GET | /api/reports | Protected |
| POST | /api/reports | Protected |
| PATCH | /api/reports/:id/review | Admin |
| GET | /api/notifications | Protected |
| PATCH | /api/notifications/mark-all-read | Protected |
| POST | /api/upload | Protected |
