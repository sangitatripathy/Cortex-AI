# Cortex-AI 🤖

**Cortex-AI** is a full-stack, microservice-based AI chat platform that intelligently routes user prompts to specialized AI agents. It supports conversational AI, real-time web search, coding assistance, PDF and PPT generation, image generation, image analysis, and Retrieval-Augmented Generation (RAG) over uploaded PDFs.

Built with React, Node.js, LangGraph, LangChain, Redis, MongoDB, and multiple AI providers, Cortex-AI provides a scalable architecture for interacting with specialized AI capabilities through a unified interface.

---

## ✨ Features

- **Google Authentication** – Secure Google sign-in using Firebase Authentication.
- **Session-Based Authorization** – Redis-backed session management using HTTP cookies.
- **Persistent Conversations** – Store conversations and messages in MongoDB.
- **Intelligent Agent Routing** – LangGraph-powered orchestration to select the appropriate AI agent.
- **Specialized AI Agents** – Dedicated agents for chat, search, coding, PDF, PPT, and vision tasks.
- **PDF RAG** – Retrieve relevant information from uploaded PDF documents using vector search.
- **Image Analysis** – Analyze and understand user-uploaded images.
- **Image Generation** – Generate AI-powered images.
- **AI-Generated Artifacts** – Generate downloadable documents and presentations.
- **Conversation Memory** – Redis-backed conversation context and memory.
- **Billing Integration** – Razorpay integration for payment processing.
- **Cloud Storage** – AWS S3 integration for document storage.
- **Vector Search** – Qdrant for semantic document retrieval.
- **Microservice Architecture** – Independently structured authentication, chat, agent, and billing services.

---

## 🛠️ Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React 19, Vite 8, Redux Toolkit, Tailwind CSS 4 |
| API Gateway | Express 5, HTTP Proxy, CORS, Cookies, Morgan |
| Authentication | Firebase Auth, Firebase Admin, Redis Sessions |
| Chat Service | Express 5, MongoDB, Mongoose |
| Agent Orchestration | LangGraph, LangChain |
| AI Providers | Google Gemini, Groq, OpenRouter |
| Web Search | Tavily |
| Database | MongoDB |
| Caching & Memory | Redis |
| Cloud Storage | AWS S3 |
| Vector Database | Qdrant |
| Billing | Razorpay |
| PDF Generation | PDFKit |
| Presentation Generation | PPTXGenJS |
| Deployment | Docker, Docker Compose |

---

## 🏗️ Architecture

Cortex-AI follows a microservice-based architecture in which the API Gateway acts as the single entry point for frontend requests.

The gateway handles authentication validation, session management, and request routing before forwarding requests to the appropriate backend service.

### System Architecture

```mermaid
flowchart LR
    U[User] --> F[React Frontend]
    F --> G[Express API Gateway]

    G -->|Public| A[Auth Service]
    G -->|Protected| C[Chat Service]
    G -->|Protected| AG[Agent Service]
    G -->|Protected| B[Billing Service]

    A --> M[(MongoDB)]
    C --> M
    AG --> M
    B --> M

    A --> R[(Redis)]
    G --> R
    AG --> R
    AG --> V[(Qdrant)]
    AG --> S[(AWS S3)]

    AG --> LG[LangGraph Router]

    LG --> CH[Chat Agent]
    LG --> SE[Search Agent]
    LG --> CO[Coding Agent]
    LG --> PDF[PDF Agent]
    LG --> PPT[PPT Agent]
    LG --> VI[Vision Agent]
    LG --> PR[PDF RAG Agent]
    LG --> IA[Image Analyzer]

    SE --> CH
    B --> RP[Razorpay]
```

### Microservices

| Service | Responsibility |
|---|---|
| API Gateway | Request routing, session validation, reverse proxy |
| Auth Service | Firebase authentication and Redis session management |
| Chat Service | Conversation and message persistence |
| Agent Service | LangGraph orchestration and AI agent execution |
| Billing Service | Razorpay payment and billing operations |

---

## 🔄 Request Flow

The following sequence illustrates how an authenticated user request travels through the system.

```mermaid
sequenceDiagram
    actor User
    participant Frontend
    participant Gateway
    participant Redis
    participant Auth
    participant Agent
    participant Chat
    participant LangGraph

    User->>Frontend: Sign in with Google
    Frontend->>Auth: POST /api/auth/login
    Auth->>Redis: Store user session
    Auth-->>Frontend: Set session cookie

    User->>Frontend: Enter prompt
    Frontend->>Gateway: POST /api/agent
    Gateway->>Redis: Validate session cookie
    Redis-->>Gateway: User and session data

    Gateway->>Agent: Forward request with user headers
    Agent->>Chat: Save user message
    Agent->>LangGraph: Invoke agent graph

    LangGraph-->>Agent: Generated response / artifacts
    Agent->>Chat: Save assistant message

    Agent-->>Gateway: Return response
    Gateway-->>Frontend: Answer, images, and artifacts
```

---

## 🧠 Agent Workflow

The Agent Service uses LangGraph to orchestrate specialized agents based on user intent and the type of input received.

### Agent Routing

```mermaid
flowchart TD
    START[User Prompt] --> R{Router}

    R -->|Explicit Agent| EA[Selected Agent]
    R -->|PDF Upload| PDFRAG[PDF RAG]
    R -->|Image Upload| IMG[Image Analyzer]
    R -->|Auto Mode| LLM[LLM Router]

    LLM --> OPT{Agent Selection}

    OPT --> Chat[Chat Agent]
    OPT --> Search[Search Agent]
    OPT --> Coding[Coding Agent]
    OPT --> PDF[PDF Agent]
    OPT --> PPT[PPT Agent]
    OPT --> Vision[Vision Agent]

    Search --> Chat

    Chat --> END[Response]
    Coding --> END
    PDF --> END
    PPT --> END
    Vision --> END
    PDFRAG --> END
    IMG --> END
```

### Supported Agents

| Agent | Description |
|---|---|
| `chat` | General conversations, explanations, and question answering |
| `search` | Real-time web searches and recent information retrieval |
| `coding` | Code generation, debugging, and architecture assistance |
| `pdf` | PDF document generation |
| `ppt` | PowerPoint presentation generation |
| `vision` | AI image generation |
| `pdfRag` | Retrieval and question answering from uploaded PDFs |
| `imageAnalyzer` | Analysis and understanding of uploaded images |
| `auto` | Automatically selects the appropriate agent based on the prompt |

**Agent Workflow Highlights:**

- Auto mode uses an LLM-powered router to select the most appropriate agent.
- Explicit agent selection allows users to directly choose a specialized agent.
- Search results are passed to the Chat Agent to generate a contextual response.
- PDF uploads are processed through the PDF RAG workflow.
- Image uploads are handled by the Image Analyzer.
- Conversation context is maintained using Redis and persistent chat history in MongoDB.

---

## 📁 Project Structure

```text
Cortex-AI/
│
├── frontend/
│   ├── src/
│   │   ├── api/                  # Axios API request modules
│   │   ├── components/           # Chat, sidebar, artifact, and billing UI
│   │   ├── pages/                # Application pages
│   │   ├── redux/                # Redux store and application slices
│   │   ├── assets/               # Frontend images and icons
│   │   ├── App.jsx               # User initialization and application shell
│   │   └── main.jsx              # React entry point
│   │
│   ├── utils/
│   │   ├── axios.js              # Shared API client
│   │   └── firebase.js           # Firebase client configuration
│   │
│   ├── public/                   # Public favicon and icon assets
│   └── package.json
│
└── backend/
    │
    ├── gateway/
    │   ├── controllers/          # Gateway-specific controllers
    │   ├── middleware/           # Session authentication
    │   ├── utils/                # Authenticated reverse-proxy helpers
    │   └── index.js              # Gateway entry point
    │
    ├── services/
    │   ├── auth/                 # Firebase login and Redis sessions
    │   ├── chat/                 # Conversations and messages
    │   ├── agent/                # LangGraph agent execution
    │   └── billing/              # Razorpay plans and payments
    │
    ├── shared/
    │   └── redis/
    │       └── redis.js          # Shared Redis client
    │
    ├── docker-compose.yml        # Local Redis infrastructure
    └── package.json
```

---

## 🚀 Getting Started

Follow these steps to run Cortex-AI locally.

### Prerequisites

Make sure you have the following installed:

- Node.js 20 or later
- npm
- MongoDB
- Docker and Docker Compose
- Firebase project
- At least one supported AI provider API key

**Optional integrations:**

- AWS account with S3 access
- Qdrant instance
- Tavily API key
- Razorpay account

### 1. Clone the Repository

```bash
git clone https://github.com/sangitatripathy/Cortex-AI.git

cd Cortex-AI
```

### 2. Start Redis

Navigate to the backend directory:

```bash
cd backend
```

Start the Redis container:

```bash
docker compose up -d
```

Redis will be available at:

```text
localhost:6379
```

### 3. Configure the Frontend

Create a `.env` file inside the `frontend/` directory.

```env
VITE_SERVER_URL=http://localhost:3000

VITE_FIREBASE_API_KEY=your_firebase_api_key
```

Install dependencies:

```bash
cd frontend
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend will normally be available at:

```text
http://localhost:5173
```

### 4. Configure Backend Services

Each backend service requires its own environment configuration.

Create `.env` files inside the respective service directories.

#### API Gateway

Location: `backend/gateway/.env`

```env
PORT=3000
FRONTEND_URL=http://localhost:5173

AUTH_SERVICE_URI=http://localhost:3001
CHAT_SERVICE_URI=http://localhost:3002
AGENT_SERVICE_URI=http://localhost:3003
BILLING_SERVICE_URI=http://localhost:3004

REDIS_URL=redis://localhost:6379
```

#### Auth Service

Location: `backend/services/auth/.env`

```env
PORT=3001

MONGODB_URI=your_mongodb_connection_string
REDIS_URL=redis://localhost:6379
```

Additional Firebase Admin credentials may be required in:

```text
backend/services/auth/config/firebase.js
```

#### Chat Service

Location: `backend/services/chat/.env`

```env
PORT=3002

MONGODB_URI=your_mongodb_connection_string
```

#### Agent Service

Location: `backend/services/agent/.env`

```env
PORT=3003

MONGODB_URI=your_mongodb_connection_string
REDIS_URL=redis://localhost:6379

CHAT_SERVICE=http://localhost:3002
```

Configure the required AI provider and external service credentials.

```env
# AI Providers
GOOGLE_API_KEY=your_google_api_key
GROQ_API_KEY=your_groq_api_key
OPENROUTER_API_KEY=your_openrouter_api_key

# Web Search
TAVILY_API_KEY=your_tavily_api_key

# AWS S3
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=your_aws_region
S3_BUCKET_NAME=your_s3_bucket_name

# Qdrant
QDRANT_URL=your_qdrant_url
QDRANT_API_KEY=your_qdrant_api_key
```

Use the exact environment variable names supported by the corresponding provider configuration files.

#### Billing Service

Location: `backend/services/billing/.env`

```env
PORT=3004

MONGODB_URI=your_mongodb_connection_string

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

### 5. Install and Start Backend Services

Install the dependencies and start each service independently.

Open separate terminal windows for each service.

**API Gateway**

```bash
cd backend/gateway

npm install
npm run dev
```

**Auth Service**

```bash
cd backend/services/auth

npm install
npm run dev
```

**Chat Service**

```bash
cd backend/services/chat

npm install
npm run dev
```

**Agent Service**

```bash
cd backend/services/agent

npm install
npm run dev
```

**Billing Service**

```bash
cd backend/services/billing

npm install
npm run dev
```

Once all services are running, open:

```text
http://localhost:5173
```

---

## 🔐 Authentication & Authorization

Cortex-AI uses Firebase Authentication and Redis-backed sessions.

The authentication workflow:

1. Users sign in using their Google account through Firebase Authentication.
2. The frontend sends the authentication request to the Auth Service.
3. The Auth Service verifies the Firebase identity.
4. A session is created and stored in Redis.
5. The session identifier is sent to the frontend through an HTTP cookie.
6. The API Gateway validates the session before forwarding protected requests.
7. The gateway forwards authenticated user information to downstream services through request headers.

Protected requests include:

```text
x-user-id
x-session-id
```

---

## 🔌 API Routes

All frontend requests are routed through the API Gateway.

| Gateway Route | Service | Authentication |
|---|---|---|
| `/api/auth/*` | Auth Service | Public |
| `/api/chat/*` | Chat Service | Required |
| `/api/agent/*` | Agent Service | Required |
| `/api/billing/*` | Billing Service | Required |
| `/api/me` | API Gateway | Required |

The gateway acts as a reverse proxy, forwarding requests to the appropriate microservice.

---

## 🗄️ Data & Storage

Cortex-AI uses multiple storage technologies depending on the requirements of each component.

| Technology | Purpose |
|---|---|
| MongoDB | Persistent conversations, messages, and application data |
| Redis | Session management and conversation memory |
| AWS S3 | Document and file storage |
| Qdrant | Vector embeddings and semantic document retrieval |

---

## 🎨 Frontend State Management

Redux Toolkit manages the application's global state.

Major state modules include:

- **User Slice** – User authentication and profile state.
- **Conversation Slice** – Active conversation and conversation list.
- **Messages Slice** – Chat messages and conversation updates.
- **Artifact State** – Generated artifacts and associated UI state.
- **Billing State** – Billing drawer and payment-related UI state.

Important modules:

```text
frontend/src/redux/
├── store.js
├── userSlice.js
├── conversationSlice.js
└── messageslice.js
```

---

## 🐳 Docker Support

Cortex-AI includes Docker support for individual backend services.

Each backend service has its own Dockerfile.

The current Docker Compose configuration starts the Redis infrastructure container only.

Start Redis:

```bash
cd backend

docker compose up -d
```

Stop Redis:

```bash
docker compose down
```

The complete application stack currently runs through individual development commands rather than a unified Docker Compose configuration.

---

## 📜 Development Scripts

### Frontend

| Command | Description |
|---|---|
| `npm run dev` | Start Vite development server |
| `npm run build` | Build frontend for production |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview production
