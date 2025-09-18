Kouak Chat App

Prerequisites
- Node.js 22+

Setup
1. Backend
   - cd backend
   - Copy .env: DATABASE_URL="file:./prisma/dev.db", JWT_SECRET=..., PORT=4000, CLIENT_URL=http://localhost:5173
   - npx prisma generate
   - npx prisma migrate dev --name init
   - npm run dev

2. Frontend
   - cd frontend
   - npm install
   - npm run dev

Open http://localhost:5173


