# Senda

**A full-stack web application for headache tracking and community support.**

Senda is a web application designed to help users record headache episodes, monitor symptom patterns and explore potential triggers over time. It also provides a community space where users can share experiences and interact with others.

---

## Features

### Authentication
- User registration and login.
- Session-based authentication.
- Password hashing.
- Protected application features.

### Headache Tracking
- Create, view, edit and delete headache episodes.
- Record episode dates, times and intensity.
- Track symptoms, pain location, notes and possible contributing factors.

### Dashboard & Statistics
- Monthly episode statistics.
- Average episode intensity.
- Weekly activity visualization.
- Overview of recorded episodes.

### Community
- Browse community posts.
- Create and share posts.
- Like posts.
- Comment and interact with other users.

---

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Backend | Node.js, Express, TypeScript |
| Database | MySQL |
| ORM | Prisma |
| Validation | Zod |
| Authentication | bcrypt, express-session |
| Session Storage | express-mysql-session |

---

## Architecture

Senda follows a client-server architecture with three main components:

- **Frontend:** Handles the user interface and communicates with the backend through HTTP requests.
- **Backend:** Provides the REST API, manages authentication and implements application logic.
- **Database:** MySQL stores user accounts, headache episodes and community data. Prisma is used for database access.

---

## Project Structure

```text
Senda/
├── backend/
│   ├── prisma/
│   └── src/
│       ├── lib/
│       ├── middleware/
│       ├── routes/
│       └── server.ts
│
├── src/
│   ├── app/
│   ├── components/
│   └── lib/
│
├── public/
├── package.json
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js
- npm
- MySQL

### 1. Clone the repository

```bash
git clone https://github.com/smodys/Senda.git
cd Senda
```

### 2. Install dependencies

Install frontend dependencies:

```bash
npm install
```

Install backend dependencies:

```bash
cd backend
npm install
```

### 3. Environment Variables

Configure the environment variables required by the frontend and backend.

The backend requires:

- `DATABASE_URL`: MySQL database connection string.
- `SESSION_SECRET`: Secret used to sign session identifiers.

Never commit actual credentials or `.env` files to the repository.

### 4. Run the application

Start the backend in one terminal:

```bash
cd backend
npm run dev
```

Start the frontend in a separate terminal, from the project root:

```bash
npm run dev
```

The frontend is normally available at:

http://localhost:3000

The backend runs on its configured development port.

---

## Project Status

Senda is an ongoing personal software engineering project. Its core features include authentication, headache episode management, statistical visualization and community interactions.

Further improvements and refinements are planned.

---

## Author

**Manuela Pastor Nolasco**

Computer Science Engineering Student

- GitHub: [@smodys](https://github.com/smodys)

---

*Developed as a personal project to explore full-stack web development, software architecture, database management and user authentication.*
