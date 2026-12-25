# RepoIQ 🚀
### AI-Powered Repository Intelligence Platform

**Understand your codebase. Generate documentation. Explore architecture. Ask questions with AI.**

RepoIQ is an AI-powered developer platform designed to simplify codebase understanding. It helps developers explore GitHub repositories, analyze project architecture, generate technical documentation, and interact with their codebases using AI.

By combining GitHub integration, automated code analysis, MongoDB, and Google's Gemini API, RepoIQ brings essential repository intelligence tools into one centralized workspace.

<p align="center">
  <a href="https://repo-iq-sigma.vercel.app"><strong>🌐 Live Demo</strong></a>
  &nbsp; | &nbsp;
  <a href="https://github.com/adarsh0018912/RepoIQ"><strong>📦 GitHub Repository</strong></a>
</p>

---

## ✨ Features

### 📁 1. GitHub Repository Management
- Connect and manage GitHub repositories using repository URLs.
- Fetch repository metadata and information.
- Explore repository file structures.
- Retrieve source code and repository information through GitHub API integration.
- Manage repositories from a centralized dashboard.

### 📝 2. AI-Powered Documentation Generator
- Generate technical documentation using Google Gemini.
- Create documentation for individual repositories.
- Save AI-generated documentation to MongoDB.
- View, update, and delete existing documentation.

**Supported documentation types:**
- README
- API Reference
- Setup Guide
- Module Documentation

### 🤖 3. Codebase AI
- Ask natural-language questions about your repositories.
- Receive AI-generated answers using repository context.
- Maintain conversational context across recent questions.
- Understand code functionality and implementation details.
- Explore unfamiliar codebases more efficiently.

### 🏗️ 4. Architecture Intelligence
- Analyze repository architecture and project structure.
- Identify source files and dependencies.
- Extract relationships between code components.
- Generate structured architecture analysis data.
- Understand how different parts of a project connect.

### 🔐 5. Authentication & GitHub Integration
- Email and password authentication.
- JWT-based authentication.
- GitHub OAuth login.
- GitHub profile integration.
- User profile management.

### 📊 6. Developer Dashboard
- Centralized repository overview.
- Repository and documentation management.
- Dedicated Codebase AI and Architecture workspaces.
- Responsive dark-themed interface.
- Integrated application settings.

---

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| AI / LLM | Google Gemini API |
| Repository Integration | GitHub REST API |
| Authentication | JWT, GitHub OAuth |
| API Architecture | REST APIs |
| Deployment | Vercel |
| Version Control | Git, GitHub |

---

## 🏗️ Project Structure

```text
RepoIQ/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── repository.jsx
│   │   │   ├── documentation.jsx
│   │   │   ├── codebaseai.jsx
│   │   │   ├── architecture.jsx
│   │   │   └── settings.jsx
│   │   │
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── Middlewares/
│   ├── routers/
│   ├── services/
│   ├── utils/
│   ├── app.js
│   ├── server.js
│   └── package.json
│
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites

- Node.js
- npm
- Git
- MongoDB
- Google Gemini API key
- GitHub OAuth credentials

### 1. Clone the Repository

```bash
git clone https://github.com/adarsh0018912/RepoIQ.git
cd RepoIQ
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key

GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GITHUB_CALLBACK_URL=http://localhost:5000/api/auth/github/callback

CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173`

**Security:** Never commit `.env` files, API keys, database credentials, or OAuth secrets to GitHub.

---

## 🔌 API Overview

| Module | Base Endpoint | Description |
|---|---|---|
| Authentication | `/api/auth` | Registration, login, GitHub OAuth and user authentication |
| Repositories | `/api/repositories` | Repository management and GitHub integration |
| Documentation | `/api/documentation` | Documentation management and AI generation |
| Architecture | `/api/architecture` | Repository architecture analysis |
| Codebase AI | `/api/ai` | AI-powered codebase question answering |

### Repository Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/repositories` | Add a repository |
| GET | `/api/repositories` | Retrieve repositories |
| GET | `/api/repositories/:id` | Get repository details |
| DELETE | `/api/repositories/:id` | Delete a repository |

### Documentation Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/documentation/:id` | Create documentation |
| GET | `/api/documentation/:id` | Retrieve repository documentation |
| GET | `/api/documentation/:id/:docId` | Retrieve a specific document |
| PUT | `/api/documentation/:id/:docId` | Update documentation |
| DELETE | `/api/documentation/:id/:docId` | Delete documentation |
| POST | `/api/documentation/:id/generate` | Generate documentation using AI |

---

## 🌐 Links

| Resource | Link |
|---|---|
| Live Application | https://repo-iq-sigma.vercel.app |
| GitHub Repository | https://github.com/adarsh0018912/RepoIQ |
| Developer Profile | https://github.com/adarsh0018912 |

---

## 👨‍💻 Author

**Adarsh Kumar Singh**

[GitHub Profile](https://github.com/adarsh0018912)

---

<p align="center">
  ⭐ If you find RepoIQ useful, consider giving the repository a star!
</p>

<p align="center">
  **RepoIQ — Understand Your Codebase. Smarter. 🚀**
</p>
