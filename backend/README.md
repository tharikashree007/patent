# PatentIQ – Multi-Agent AI System for Patent Novelty Assessment

A production-ready FastAPI backend that uses a **LangGraph multi-agent pipeline** to analyze uploaded project documents and generate structured patent novelty assessment reports.

---

## Architecture Overview

```
Upload → DocumentParser → Summarizer → FeatureExtractor → InnovationDetector
       → SimilarityAnalyzer → NoveltyAssessor → RecommendationAgent → ReportGenerator
```

Each stage is an independent LangGraph node. The shared `AgentState` TypedDict flows through the graph, accumulating results at each step.

---

## Tech Stack

| Layer | Technology |
|---|---|
| API | FastAPI 0.115 |
| Agent Orchestration | LangGraph 0.2 |
| LLM | LangChain + OpenAI (gpt-4o-mini) |
| Database | PostgreSQL 16 + SQLAlchemy 2 (async) |
| Migrations | Alembic |
| Vector Store | ChromaDB |
| Embeddings | SentenceTransformers (all-MiniLM-L6-v2) |
| Document Parsing | PyMuPDF, python-docx, python-pptx |
| PDF Reports | ReportLab |
| Auth | JWT (access + refresh tokens) |
| Containers | Docker + Docker Compose |

---

## Project Structure

```
backend/
├── app/
│   ├── api/            # FastAPI routers (auth, projects, analysis, reports)
│   ├── agents/         # 8 LangGraph agent nodes
│   ├── graph/          # LangGraph state + pipeline wiring
│   ├── services/       # document, embedding, report services
│   ├── db/             # SQLAlchemy engine + session
│   ├── models/         # ORM models (User, Project, AnalysisReport)
│   ├── schemas/        # Pydantic request/response schemas
│   ├── core/           # config, security, logging
│   ├── utils/          # LLM wrapper, file utilities
│   └── main.py
├── alembic/            # DB migration scripts
├── tests/              # pytest test suite
├── uploads/            # Uploaded documents (gitignored)
├── reports/            # Generated PDF reports (gitignored)
├── chroma_db/          # ChromaDB vector store (gitignored)
├── requirements.txt
├── Dockerfile
├── docker-compose.yml
└── alembic.ini
```

---

## Quick Start

### Option 1 – Docker Compose (recommended)

```bash
cp .env.example .env
# Edit .env and set OPENAI_API_KEY

docker-compose up --build
```

API available at: `http://localhost:8000`  
Swagger UI: `http://localhost:8000/docs`

### Option 2 – Local Development

```bash
# 1. Create and activate virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Configure environment
cp .env.example .env
# Edit .env with your DATABASE_URL and OPENAI_API_KEY

# 4. Run DB migrations
alembic upgrade head

# 5. Start the server
uvicorn app.main:app --reload --port 8000
```

---

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login, get JWT tokens |
| POST | `/api/auth/refresh` | Refresh access token |
| GET | `/api/auth/me` | Get current user profile |

### Projects
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/projects/upload` | Upload PDF/DOCX/PPTX |
| GET | `/api/projects` | List user's projects |

### Analysis
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/analysis/run/{project_id}` | Trigger novelty analysis pipeline |

### Reports
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/reports/{project_id}` | Get report JSON data |
| GET | `/api/reports/download/{project_id}` | Download PDF report |

---

## Multi-Agent Pipeline

| Agent | Responsibility |
|---|---|
| **DocumentParser** | Extract & clean text from PDF/DOCX/PPTX |
| **Summarizer** | Executive summary, project goal & scope |
| **FeatureExtractor** | Problem statement, objectives, tech stack |
| **InnovationDetector** | Novel components, unique contributions |
| **SimilarityAnalyzer** | ChromaDB vector search, similarity scoring |
| **NoveltyAssessor** | novelty_score + patentability_score (0–100) |
| **RecommendationAgent** | Actionable improvement suggestions |
| **ReportGenerator** | Compiled PDF report via ReportLab |

---

## Running Tests

```bash
pytest --cov=app tests/
```

---

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `SECRET_KEY` | JWT signing key | (required) |
| `DATABASE_URL` | PostgreSQL connection string | (required) |
| `OPENAI_API_KEY` | OpenAI API key | (required) |
| `LLM_MODEL` | LLM model name | `gpt-4o-mini` |
| `EMBEDDING_MODEL` | SentenceTransformer model | `all-MiniLM-L6-v2` |
| `MAX_FILE_SIZE_MB` | Upload file size limit | `50` |

---

## Extending with Future Agents

The pipeline is designed for easy extension. To add a new agent (e.g., Patent Search Agent):

1. Create `app/agents/patent_search_agent.py`
2. Add new fields to `AgentState` in `app/graph/state.py`
3. Register the node in `app/graph/pipeline.py` and wire it into the graph

---

## License

MIT
