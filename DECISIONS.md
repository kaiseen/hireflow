# Technical Decisions — HireFlow AI

## 1. MERN Stack

I selected React, Node.js, Express and MongoDB because they provide a familiar JavaScript ecosystem and support rapid full-stack development. MongoDB accommodates flexible candidate profiles and document metadata without requiring complex relational schemas.

## 2. Agentic AI with Groq

I used Groq with structured LLM tool calling instead of allowing the model to access the database directly. A controlled tool registry validates arguments and restricts available operations, improving predictability and security.

## 3. Grounded Responses and Citations

Database records and document excerpts are assigned source identifiers before answer generation. A separate response-generation step and citation validation reduce unsupported answers. When relevant evidence is unavailable, the assistant acknowledges that limitation.

## 4. Lightweight Document Retrieval

I selected MongoDB text search and overlapping document chunks instead of a separate vector database. This reduces infrastructure complexity and development time. The trade-off is weaker retrieval for semantic or paraphrased queries.

## 5. Human-in-the-Loop Execution

AI-generated stage changes are stored as pending action proposals. Execution requires explicit approval, server-side permission checks, ownership validation and candidate-state verification. MongoDB transactions protect action execution and audit logging against partial updates.

## 6. Authentication and Data Quality

JWT authentication, bcrypt password hashing, role-based authorization and Zod validation protect application endpoints. CSV normalization handles inconsistent names, skills, dates, notice periods and duplicate records while preserving unknown values.

## 7. Deployment and Scope

Render and Vercel were selected to simplify backend and frontend deployment. I prioritized functional recruitment workflows, grounded AI responses and controlled actions over additional infrastructure.

Current trade-offs include session-based chat history, keyword retrieval, limited AI write actions and deferred comprehensive integration testing.

AI-assisted development was used for implementation guidance, debugging and documentation.
