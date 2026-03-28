# Agrinova — DevOps & Security System

## Problem 1 — CI/CD Pipeline Automation
**Tools:** Jenkins, Docker, GitHub Actions

### Pipeline Flow
1. Code pushed to GitHub
2. GitHub Actions runs tests + builds Docker images
3. Jenkins pulls and deploys via docker compose

### GitHub Actions
- Runs on every push to `main`
- Job 1: Install → Test → Build Docker images
- Job 2: Full integration test with docker compose

### Jenkins
- Pipeline defined in `Jenkinsfile`
- Stages: Checkout → Install & Test → Build → Deploy
- Access: http://localhost:8080

### CI/CD Links
- GitHub Actions: https://github.com/agrinova-in/CI-CD-Devops/actions
- Jenkinsfile: ./Jenkinsfile

---

## Problem 2 — Cloud Security & Threat Detection
**Tools:** Node.js, Express, Docker

### Features
- IP-based rate limiting and blocking
- Structured JSON logging with log rotation
- Real-time alerts on suspicious activity
- Admin API for monitoring

### Endpoints
| Endpoint | Description |
|---|---|
| GET /health | Service health check |
| GET /status | Full system status |
| GET /logs | Last 100 security logs |
| GET /alerts | Last 50 alerts |
| GET /metrics | Live threat metrics |
| GET /dashboard | Admin overview |

---

## Run Locally

### Clone
```bash
git clone https://github.com/agrinova-in/CI-CD-Devops.git
cd agrinova
```

### With Docker (recommended)
```bash
docker compose up --build
```

### Without Docker
```bash
# Terminal 1
cd apps/security && npm install && node index.js

# Terminal 2
cd apps/api && npm install && node server.js
```

## Services
- API → http://localhost:3000
- Security → http://localhost:4000
- Jenkins → http://localhost:8080