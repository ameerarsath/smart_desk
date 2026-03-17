# Smart Helpdesk Backend API

A comprehensive backend API for a Smart Helpdesk application with AI-powered agentic triage capabilities.

## Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│                 │    │                 │    │                 │
│   Frontend      │◄──►│   Express API   │◄──►│   MongoDB       │
│   (React)       │    │   (Node.js)     │    │   (Atlas)       │
│                 │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐    ┌─────────────────┐
                       │                 │    │                 │
                       │   BullMQ        │◄──►│   Redis         │
                       │   (Job Queue)   │    │   (Cache/Queue) │
                       │                 │    │                 │
                       └─────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │                 │
                       │   Agent Service │
                       │   (AI Triage)   │
                       │                 │
                       └─────────────────┘
```

## Features

- **Authentication & Authorization**: JWT-based auth with role-based access control (Admin/Agent/User)
- **Knowledge Base Management**: CRUD operations for KB articles with search capabilities
- **Ticket Management**: Complete ticket lifecycle with status tracking and replies
- **AI-Powered Triage**: Automated classification, KB retrieval, and response drafting
- **Audit Trail**: Comprehensive logging of all system actions with trace IDs
- **Configuration Management**: Dynamic system configuration for AI thresholds
- **Queue Processing**: Asynchronous job processing with BullMQ and Redis
- **Rate Limiting**: Protection against abuse with configurable limits
- **Health Checks**: Monitoring endpoints for system status

## Quick Start

### Prerequisites

- Node.js 20+
- MongoDB (local or Atlas)
- Redis
- Docker & Docker Compose (recommended)

### Environment Setup

1. Clone the repository
2. Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

3. Update the environment variables:

```env
MONGO_URI=mongodb://localhost:27017/helpdesk
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-super-secret-jwt-key
AUTO_CLOSE_ENABLED=true
CONFIDENCE_THRESHOLD=0.78
STUB_MODE=true
OPENAI_API_KEY=sk-your-openai-key-optional
```

### Running with Docker (Recommended)

```bash
# Start all services
docker-compose up

# Seed the database
docker-compose exec app npm run seed
```

### Running Locally

```bash
# Install dependencies
npm install

# Start MongoDB and Redis (if running locally)
# mongod
# redis-server

# Build the application
npm run build

# Seed the database
npm run seed

# Start the development server
npm run dev
```

The API will be available at `http://localhost:8080`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Knowledge Base
- `GET /api/kb` - Search/list articles
- `POST /api/kb` - Create article (admin only)
- `PUT /api/kb/:id` - Update article (admin only)
- `DELETE /api/kb/:id` - Delete article (admin only)

### Tickets
- `GET /api/tickets` - List tickets
- `POST /api/tickets` - Create ticket
- `GET /api/tickets/:id` - Get ticket details
- `POST /api/tickets/:id/reply` - Add reply (agents only)
- `POST /api/tickets/:id/assign` - Assign ticket

### Agent
- `GET /api/agent/suggestion/:ticketId` - Get AI suggestion
- `POST /api/agent/triage` - Manual triage trigger (admin only)

### Configuration
- `GET /api/config` - Get system config (admin only)
- `PUT /api/config` - Update system config (admin only)

### Audit
- `GET /api/audit/tickets/:ticketId` - Get audit trail

### Health Checks
- `GET /healthz` - Basic health check
- `GET /readyz` - Readiness check with dependencies

## Agentic Workflow

The AI triage system follows this workflow:

1. **Plan**: Create execution plan (classify → retrieve → draft → decide)
2. **Classify**: Categorize ticket using LLM or keyword matching
3. **Retrieve**: Search KB for relevant articles using keyword/semantic search
4. **Draft**: Generate response with KB citations
5. **Decide**: Auto-close if confidence ≥ threshold, otherwise assign to human
6. **Log**: Record all steps with trace ID for auditability

### LLM Providers

#### Stub Mode (Default)
- Deterministic keyword-based classification
- Template-based response generation
- No external API dependencies
- Perfect for development and testing

#### OpenAI Integration
- GPT-5 for classification and drafting
- Structured prompts with guardrails
- Fallback to stub mode on API failures
- Set `STUB_MODE=false` and provide `OPENAI_API_KEY`

## Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run with coverage
npm run test -- --coverage
```

Test Coverage:
- Authentication (registration, login, JWT validation)
- Ticket management (CRUD, replies, assignment)
- Knowledge base (search, CRUD, permissions)
- Agent service (classification, drafting, decision logic)
- Audit logging

## Default Users (After Seeding)

- **Admin**: `admin@helpdesk.ai` / `admin123`
- **Agent**: `agent@helpdesk.ai` / `agent123`  
- **User**: `user@example.com` / `user123`

## Security Features

- Password hashing with bcrypt (12 rounds)
- JWT tokens with expiration
- Rate limiting (100 req/15min globally, 5 req/15min for auth)
- Input validation with Zod schemas
- CORS protection
- Helmet security headers
- No sensitive data in logs
- SQL injection prevention (NoSQL with Mongoose)

## Monitoring & Observability

- Structured JSON logging
- Request/response logging with Morgan
- Trace IDs for request correlation
- Audit trail for all actions
- Health check endpoints
- Error tracking and alerting ready

## Production Considerations

- Use strong JWT secrets
- Configure proper CORS origins
- Set up log aggregation (ELK, Datadog, etc.)
- Monitor queue health and job failures
- Implement proper backup strategies
- Use connection pooling for databases
- Set up alerts for system metrics

## Contributing

1. Follow the existing code structure and patterns
2. Write tests for new features
3. Update documentation
4. Use meaningful commit messages
5. Ensure all tests pass before submitting PRs

## License

MIT License - see LICENSE file for details.