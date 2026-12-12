# HireFlow AI — Agentic Recruitment Management System

An AI-powered recruitment management platform that combines candidate and job management, intelligent document retrieval, live database querying, and human-controlled AI actions.

Developed as part of the Defitex Agentic AI Full Stack Developer Technical Assessment.

## Live Demo

- Frontend: https://hireflow-alpha-plum.vercel.app
- Backend: https://hireflow-ai-backend-s1cc.onrender.com/
- GitHub: https://github.com/kaiseen/hireflow

## Features

- **Recruitment Dashboard:** View recruitment statistics and hiring pipeline.
- **Candidate Management:** Create, update, search, filter and manage candidates.
- **Job Management:** Manage job openings and required skills.
- **CSV Import:** Normalize inconsistent data, detect duplicates and validate candidate records.
- **AI Assistant:** Query live recruitment data using natural language and LLM tool calling.
- **Document Retrieval:** Upload PDF, DOCX and TXT documents and retrieve relevant policy information.
- **Source Citations:** Trace AI-generated answers to database records and document excerpts.
- **Human-in-the-Loop Actions:** Approve or reject proposed candidate stage changes before execution.
- **Audit Logs:** Track AI action proposals and their outcomes.
- **Role-Based Access Control:** Admin, recruiter and viewer permissions.
- **Chat History:** Preserve conversations during dashboard navigation using session storage.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| AI | Groq API, LLM Tool Calling |
| Authentication | JWT, bcrypt |
| Validation | Zod |
| File Processing | Multer, csv-parse, pdf-parse, Mammoth |
| Deployment | Render, Vercel |

## System Architecture

```mermaid
flowchart TD
    U[User] --> F[React Frontend]
    F --> B[Express REST API]
    B --> A[JWT Authentication and RBAC]
    A --> C[Recruitment Services]
    A --> G[AI Agent]
    C --> M[(MongoDB Atlas)]
    G --> L[Groq LLM]
    G --> T[Tool Executor]
    T --> M
    T --> D[Document Retrieval]
    D --> M
    T --> P[Action Proposal]
    P --> H[Human Approval]
    H --> V[Permission and State Validation]
    V --> M
    V --> R[Audit Log]
```

## AI Agent Workflow

1. The user submits a natural-language question.
2. The LLM selects an appropriate tool.
3. The backend validates tool arguments and user permissions.
4. Tools retrieve relevant database records or document excerpts.
5. Retrieved records are assigned source identifiers.
6. The AI generates a grounded answer with citations.
7. If sufficient evidence is unavailable, the assistant acknowledges the limitation.

## Human Approval Workflow

The AI cannot directly update candidate stages.

When a user requests a stage change, the system creates a pending action proposal containing the candidate, current stage and proposed stage.

An authorized user must explicitly approve or reject the proposal. Before executing an approved action, the backend checks permissions, ownership, expiration, current status and whether the candidate record has changed.

MongoDB transactions protect the action execution and audit logging workflow.

## Getting Started

### Prerequisites

- Node.js 22
- npm
- MongoDB Atlas account
- Groq API key
- Git

### Clone Repository

```bash
git clone https://github.com/kaiseen/hireflow.git
cd hireflow
```

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=1d
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=your_supported_groq_model
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Start the backend:

```bash
npm run dev
```

Backend health endpoint:

http://localhost:5000/api/health

### Frontend Setup

Open a separate terminal:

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

Open http://localhost:5173.

### User Roles

New registrations receive viewer permissions by default. For local assessment setup, an administrator can assign the appropriate role through the MongoDB users collection.

| Permission | Admin | Recruiter | Viewer |
|---|---|---|---|
| View recruitment records | Yes | Yes | Yes |
| Create and edit records | Yes | Yes | No |
| Delete candidates and jobs | Yes | No | No |
| Import CSV | Yes | Yes | No |
| Upload documents | Yes | Yes | No |
| Use AI assistant | Yes | Yes | Yes |
| Approve own AI actions | Yes | Yes | No |
| View audit logs | Yes | No | No |

## Example AI Queries

- Find candidates with React skills and a notice period of 15 days or less.
- Which candidates are currently in the interview stage?
- Show all open engineering jobs.
- Summarize the recruitment pipeline.
- What is the company's standard notice period?
- Move a specified candidate to the Offer stage.

The final example generates an action proposal rather than directly modifying the database.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Health check |
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Authenticate user |
| GET | /api/auth/me | Current user |
| GET | /api/candidates | List candidates |
| POST | /api/candidates | Create candidate |
| PUT | /api/candidates/:id | Update candidate |
| DELETE | /api/candidates/:id | Delete candidate |
| PATCH | /api/candidates/:id/stage | Update candidate stage |
| GET | /api/jobs | List jobs |
| POST | /api/jobs | Create job |
| GET | /api/dashboard/stats | Dashboard statistics |
| POST | /api/import/candidates | Import CSV |
| POST | /api/documents | Upload document |
| GET | /api/documents | List documents |
| POST | /api/assistant/chat | AI assistant |
| GET | /api/actions | List action proposals |
| POST | /api/actions/:id/approve | Approve action |
| POST | /api/actions/:id/reject | Reject action |
| GET | /api/audit | View audit logs |

## Testing

Run backend unit tests:

```bash
cd backend
npm test
```

## Application Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Candidate Management
![Candidates](screenshots/candidates.png)

### AI Assistant
![AI Assistant](screenshots/ai-assistant.png)

### Human Approval
![Action Approval](screenshots/action-approval.png)

### Audit Logs
![Audit Logs](screenshots/audit-logs.png)

Unit tests cover data normalization and document chunking. Additional manual verification covers authentication, role permissions, source citations and human approval workflows.

## Known Limitations

- Document retrieval uses keyword-based search rather than vector embeddings.
- Scanned PDFs require OCR, which is not currently supported.
- Chat history is browser-session based rather than stored permanently.
- AI write actions are limited to candidate stage changes.
- Advanced integration and security testing remain future improvements.
- Free-tier backend hosting may experience cold starts.

## Future Improvements

- Semantic document retrieval using vector embeddings.
- Persistent conversation history.
- Organization-level multi-tenancy.
- Automated integration testing and CI/CD.
- Expanded action types and recruitment analytics.

## Author

**Gaurav Kumar Yadav**

Computer Science and Engineering Graduate

- GitHub: https://github.com/kaiseen
- LinkedIn: https://www.linkedin.com/in/gauravkumar8077
