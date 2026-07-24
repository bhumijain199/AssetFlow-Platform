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
```
+-------------------+             +-----------------------+
|   User Collection | <--------+  |   Project Collection  |
| (Freelancer/Client|          |  |  - projectName        |
+-------------------+          +--|  - client (Ref User)  |
                                  |  - status               |
                                  +-----------------------+
                                              ^
                                              |
                                  +-----------------------+
                                  |    File Collection    |
                                  |  - projectId (Ref)    |
                                  |  - assetName          |
                                  |  - versions: [        |
                                  |      v1: {s3Url...}   |
                                  |      v2: {s3Url...}   |
                                  |    ]                  |
                                  +-----------------------+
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

### 🔐 Authentication & Client Administration APIs
| Method | Endpoint | Access Level | Description |
|--------|----------|--------------|-------------|
| `POST` | `/api/auth/login` | Public | Authenticates user & issues HTTP-only JWT cookie |
| `POST` | `/api/auth/logout` | Private | Clears HTTP-only JWT cookie |
| `POST` | `/api/auth/create-client` | Freelancer | Creates a new Client user account |
| `GET` | `/api/auth/me` | Private | Retrieves current authenticated profile |
| `GET` | `/api/auth/clients` | Freelancer | Lists all registered Client accounts |
| `PATCH` | `/api/auth/profile` | Private | Updates profile name or password |
| `DELETE` | `/api/auth/clients/:id` | Freelancer | Removes a client account |

### 📁 Project Management APIs
| Method | Endpoint | Access Level | Description |
|--------|----------|--------------|-------------|
| `GET` | `/api/projects` | Both (Isolated) | Get paginated projects with search & status filters |
| `GET` | `/api/projects/stats/overview` | Freelancer | Get analytical overview counters |
| `GET` | `/api/projects/:id` | Both (IDOR Protected) | Get single project details |
| `POST` | `/api/projects` | Freelancer | Create a new project assigned to client |
| `PATCH` | `/api/projects/:id` | Freelancer | Update project details or status |
| `DELETE` | `/api/projects/:id` | Freelancer | Delete a project and log audit entry |

### 📄 Asset & Versioning APIs
| Method | Endpoint | Access Level | Description |
|--------|----------|--------------|-------------|
| `POST` | `/api/files/upload` | Freelancer | Upload asset file (creates v1 or appends v2, v3) |
| `GET` | `/api/files/:projectId` | Both (IDOR Protected) | Get all assets & version history for project |
| `GET` | `/api/files/signed-url/:fileId/:ver` | Both (IDOR Protected) | Generate pre-signed S3 URL for file viewing |
| `PATCH` | `/api/files/:fileId/version/:ver/approve` | Client | Approve version -> locks comments & emails |
| `DELETE` | `/api/files/:fileId` | Freelancer | Delete entire asset |
| `DELETE` | `/api/files/:fileId/version/:ver` | Freelancer | Delete a specific version |

### 💬 Threaded Comments APIs
| Method | Endpoint | Access Level | Description |
|--------|----------|--------------|-------------|
| `POST` | `/api/comments` | Both (IDOR Protected) | Add comment to version (blocked if approved) |
| `GET` | `/api/comments/:fileId/:ver` | Both (IDOR Protected) | Get threaded comments for specific version |
| `DELETE` | `/api/comments/:id` | Author / Freelancer | Delete a comment |

### 📜 Append-Only Audit Log APIs
| Method | Endpoint | Access Level | Description |
|--------|----------|--------------|-------------|
| `GET` | `/api/audit/:projectId` | Freelancer | Fetch audit trail for a specific project |
| `GET` | `/api/audit` | Freelancer | Fetch global master audit log across projects |

---

## Author
Built by Bhumi Jain — [bhumijain746@gmail.com]





