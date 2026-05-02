<div align="center">
  <h1>🚀 PulseBoard</h1>
  <p><b>Premium SaaS-style Project & Task Management Platform</b></p>
  
  <p>
    <img src="https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js" alt="Next.js" />
    <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma" />
    <img src="https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL" />
    <img src="https://img.shields.io/badge/Socket.io-010101?style=for-the-badge&logo=socket.io&logoColor=white" alt="Socket.io" />
  </p>
</div>

---

PulseBoard is a robust, production-ready project and task manager engineered for performance, designed for maximum UX, and built to scale. It provides highly responsive Kanban boards, natural language task composition, and instant websocket synchronization. 

## ✨ Key Features
- **Secure JWT Authentication**: Role-based access control protecting edge API routes.
- **Smart Natural Language Parser**: Create tasks using conversational commands (e.g., _"Redesign homepage urgent due Friday"_).
- **Real-Time Kanban Architecture**: Instantly synchronized task movements leveraging `@hello-pangea/dnd` and `Socket.io`.
- **Premium UI & UX**: Silky-smooth Framer Motion interactions layered upon responsive `shadcn/ui` components and Tailwind v4.
- **Enterprise-Ready Backend**: Statically-typed Prisma ORM bridging to a highly normalized MySQL relational database.

## 📦 Local Setup

1. **Clone & Install**
   ```bash
   git clone https://github.com/Sudhanshu-Malhotra/PulseBoard.git
   cd PulseBoard
   npm install
   ```

2. **Configure Database**
   Duplicate `.env.example` to `.env` and set your `DATABASE_URL` (MySQL).
   ```bash
   npx prisma db push
   ```

3. **Optional: Seed Demo Data**
   ```bash
   node prisma/seed.js
   ```

4. **Start Server**
   ```bash
   npm run dev
   ```
   > App runs seamlessly on `http://localhost:3000`

## 🚀 Deployment
This application is strictly configured for **Railway** deployment out-of-the-box leveraging Nixpacks.
- Push this repository to Railway.
- It will automatically utilize `railway.json` and boot the custom dual-purpose `server.js` handling both the Next frontend and WebSocket backend endpoints.

---
_Engineered with passion for scalable full-stack development._
