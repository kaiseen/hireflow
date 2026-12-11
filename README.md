# HireFlow AI – Agentic AI Recruitment Management System

HireFlow AI is a full-stack, AI-powered recruitment management system designed to simplify candidate management, job postings, recruitment workflows, and data-driven decision-making through an intelligent AI assistant.

The project is being developed as part of the **Defitex Agentic AI Full Stack Developer Technical Assessment**.

## Features

### Authentication and Security
- Secure user registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based access control.
- Protected API endpoints and frontend routes.

### Recruitment Management
- Create, view, update, and delete candidates.
- Manage job openings.
- Track candidate application status.
- Search and filter recruitment records.
- Import candidate data through CSV files.

### Agentic AI Assistant
- Natural language interaction using Groq AI.
- Tool calling to retrieve live recruitment data.
- Document upload and knowledge retrieval.
- Source citations for AI-generated responses.
- Context-aware responses.
- Explicit user confirmation before performing data-modifying actions.
- Audit logging for AI-driven operations.

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| AI Integration | Groq API |
| Authentication | JWT, bcrypt |
| API Communication | Axios, REST APIs |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| Version Control | Git and GitHub |

## System Architecture

```text
              React Frontend
                    |
                 REST API
                    |
             Express Backend
              /           \
       MongoDB Atlas     AI Agent
                            |
                         Groq API
                            |
                    Recruitment Tools
                    Document Retrieval
                    Action Confirmation
```

## Project Structure

```text
hireflow-ai/
├── backend/
│   ├── src/
│   │   ├── agents/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   └── utils/
│   ├── app.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── .gitignore
├── DECISIONS.md
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account
- Groq API key
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/kaiseen/hireflow.git
cd hireflow
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
GROQ_API_KEY=your_groq_api_key
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Start the backend server:

```bash
npm run dev
```

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

### 4. Access the Application

Open the following URL in your browser:

```text
http://localhost:5173
```

## Database Design

| Collection | Purpose |
|---|---|
| Users | Authentication and authorization |
| Candidates | Candidate information and application status |
| Jobs | Job openings and requirements |
| Documents | Uploaded recruitment documents |
| ActionRequests | Pending AI-generated action approvals |
| AuditLogs | Records of important system operations |

## AI Agent Workflow

1. The user submits a natural language query.
2. The AI agent identifies the user's intent.
3. The agent selects an appropriate recruitment tool.
4. Relevant information is retrieved from the database or uploaded documents.
5. The AI generates a response with source citations.
6. If an operation modifies data, the agent requests explicit confirmation.
7. Approved actions are executed and recorded in the audit log.

## Example AI Queries

- Show all shortlisted candidates.
- How many candidates applied for the frontend developer position?
- Find candidates with React and Node.js skills.
- Summarize the uploaded recruitment document.
- Update a candidate's status to Interview Scheduled.

## Security Considerations

- JWT-based authorization.
- Secure password hashing.
- Environment-based secret management.
- Input validation.
- Role-based access control.
- Explicit confirmation for AI-driven write operations.
- Audit logging for accountability.
- Grounded AI responses with source references.

## Development Status

- [x] Project initialization
- [x] MongoDB database connection
- [x] JWT authentication
- [x] Role-based authorization
- [x] Frontend authentication
- [x] Protected routes and dashboard foundation
- [ ] Candidate management
- [ ] Job management
- [ ] CSV import
- [ ] Groq AI agent integration
- [ ] Document retrieval and citations
- [ ] Action confirmation workflow
- [ ] Audit logging
- [ ] Testing and deployment

## Deployment

| Service | Platform | Status |
|---|---|---|
| Frontend | Vercel | Planned |
| Backend | Render | Planned |
| Database | MongoDB Atlas | Configured |

## Technical Decisions

Key architectural decisions, implementation approaches, and engineering trade-offs are documented in `DECISIONS.md`.

## Author

**Gaurav Kumar Yadav**

Computer Science and Engineering Graduate | Full Stack Developer

- GitHub: https://github.com/kaiseen
- LinkedIn: https://www.linkedin.com/in/gauravkumar8077
- Email: gauravkumar8077@gmail.com

---

Developed as part of the Defitex Agentic AI Full Stack Developer Technical Assessment.
