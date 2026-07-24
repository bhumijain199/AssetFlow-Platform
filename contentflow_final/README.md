# ContentFlow 🚀
### Freelance Client Collaboration Portal

A full-stack private portal built for freelancers to manage clients, projects, files, feedback, and approvals — all in one secure place. Eliminates messy WhatsApp and email threads.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js + Vite + Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| File Storage | AWS S3 / Cloudinary |
| Auth | JWT + HTTP-only Cookies + bcrypt |
| Email | Nodemailer |
| Caching | Redis |

---

## Features

- **Role-based Auth** — Freelancer and Client roles with JWT in HTTP-only cookies
- **Client Isolation** — Clients can only see their own assigned projects (IDOR prevention)
- **Project Management** — Create, update, delete projects with status tracking
- **Asset Version Control** — Upload files with auto-versioning (v1 → v2 → v3)
- **Threaded Comments** — Version-specific comments tied to each file revision
- **Client Approvals** — One-click approval that locks comments and notifies freelancer
- **Audit Log** — Append-only log of every action (upload, approve, comment)
- **Email Notifications** — Auto emails on upload, comment, and approval events
- **Skeleton Loading** — Smooth loading states on all data screens

---

## Project Structure

```
contentflow/
├── backend/
│   ├── config/          # DB, S3/Cloudinary, Email, Redis
│   ├── controllers/     # Route logic (auth, project, file, comment, audit)
│   ├── middleware/      # JWT auth + upload middleware
│   ├── models/          # Mongoose schemas (User, Project, File, Comment, AuditLog)
│   ├── routes/          # API route definitions
│   ├── server.js        # Express entry point
│   └── createFreelancer.js  # Run once to create your account
└── frontend/
    └── src/
        ├── components/  # Sidebar, FileCard, Modals, Comments
        ├── context/     # Auth context (global login state)
        ├── pages/       # Login, FreelancerDashboard, ClientDashboard, ProjectPage
        └── utils/       # Axios instance
```

---

## Getting Started

### 1. Clone the repo
```bash
git clone https://github.com/yourusername/contentflow.git
cd contentflow
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Fill in your values in .env
```

### 3. Create your Freelancer account (run once)
```bash
# Edit createFreelancer.js with your name/email/password
node createFreelancer.js
```

### 4. Start backend
```bash
npm run dev
```

### 5. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```

### 6. Open in browser
```
http://localhost:5173
```

---

## Environment Variables

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/contentflow
JWT_SECRET=your_secret_key

# Cloudinary (free at cloudinary.com)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your@gmail.com
EMAIL_PASS=your_app_password
FREELANCER_EMAIL=your@gmail.com

CLIENT_URL=http://localhost:5173
```

---

## API Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/login | Public |
| POST | /api/auth/create-client | Freelancer |
| GET | /api/projects | Both (filtered by role) |
| POST | /api/projects | Freelancer |
| POST | /api/files/upload | Freelancer |
| GET | /api/files/:projectId | Both |
| PATCH | /api/files/:fileId/version/:v/approve | Client |
| POST | /api/comments | Both |
| GET | /api/comments/:fileId/:version | Both |
| GET | /api/audit/:projectId | Freelancer |

---

## Author
Built by [Your Name] — [your@email.com]
