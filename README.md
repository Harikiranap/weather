# WeatherMind AI 🌤️

### "Intelligent Weather Insights Powered by Multi-Agent AI"

WeatherMind AI is a production-grade, RAG-enabled Weather Intelligence Platform custom-tailored for **Mangalore, Karnataka, India**. It leverages a multi-agent backend architecture executing cognitive tasks in isolation, persisting parameters to a MongoDB cluster, retrieving localized meteorological guidelines from a vector index, and projecting states to a premium React Vite dashboard with dynamic canvas animations.

---

## 🛠️ Technology Stack

- **Frontend**: React (Vite), TailwindCSS, Framer Motion, GSAP, Recharts
- **Backend**: Node.js, Express.js, Mongoose, Node Cron
- **Database**: MongoDB Atlas (Vector Search or Local Cosine-Similarity fallback)
- **AI Core**: Google Gemini Generative API (`gemini-1.5-flash`, `text-embedding-004`)
- **Document Loading & Extraction**: PDFKit (generation), DOCX Packer (generation), PDF-Parse, Mammoth

---

## 📊 System Architecture

### 1. General System Architecture

```mermaid
graph TD
    subgraph Client Panel (React + Tailwind)
        A[Dashboard Interface] <--> B[Admin Control Console]
    end

    subgraph API Gateway (Express REST)
        C[Weather Router]
        D[Admin Router]
    end

    subgraph Database Cluster (MongoDB)
        E[(weather_raw_data)]
        F[(weather_summaries)]
        G[(weather_knowledge_vectors)]
        H[(agent_logs)]
    end

    subgraph Cognitive Multi-Agent System
        I[Agent 1: Collector]
        J[Agent 2: AI Analyst]
        K[Agent 3: Experience Director]
    end

    A <--> C
    B <--> D
    C & D <--> Database Cluster
    
    I -->|Writes raw metrics| E
    J -->|Queries raw metrics| E
    J -->|Queries embeddings| G
    J -->|Writes summaries| F
    K -->|Evaluates theme| F
    K -->|Reads raw state| E
    
    I & J & K -->|Writes run telemetry| H
```

---

### 2. RAG Flow Pipeline

```mermaid
sequenceDiagram
    autonumber
    actor User as Admin / System Boot
    participant Processor as Doc Processor (mammoth/pdf-parse)
    participant Model as Gemini Embedding (text-embedding-004)
    participant DB as MongoDB Vector Store
    participant Agent as Agent 2 (AI Analyst)

    User->>Processor: Load PDF / DOCX Manuals
    Processor->>Processor: Text Extraction & Sliding-Window Chunking
    Processor->>Model: Request Embeddings for Chunks
    Model-->>Processor: Returns Float Arrays (768d)
    Processor->>DB: Save Chunks + Embeddings in 'weather_knowledge_vectors'
    
    Note over Agent, DB: During Ingestion Execution (RAG retrieval)
    Agent->>Model: Embed Current Query / Weather Condition
    Model-->>Agent: Returns Query Vector
    Agent->>DB: Scan Vector Cosine-Similarity (Local or Atlas index)
    DB-->>Agent: Return Top 3 Relevant Meteorology Guidelines
    Agent->>Agent: Inject Context + Raw Weather + History into Prompt
    Agent->>Agent: Call Gemini Generative Model
    Agent->>DB: Save final structured JSON to 'weather_summaries'
```

---

## 💾 MongoDB Schema Documentation

### 1. `weather_raw_data` (Raw weather history)
Stores meteorological parameters crawled hourly by Agent 1.
- `temperature`: Number (Celsius)
- `feelsLike`: Number (Celsius)
- `humidity`: Number (Percentage, 0-100)
- `windSpeed`: Number (km/h)
- `windDirection`: Number (degrees, 0-360)
- `pressure`: Number (hPa)
- `visibility`: Number (meters)
- `uvIndex`: Number (Index value)
- `cloudCoverage`: Number (Percentage, 0-100)
- `rainfall`: Number (mm, last 1h)
- `weatherCondition`: String (e.g. "Rain", "Thunderstorm", "Clouds", "Clear")
- `weatherDescription`: String (e.g. "heavy intensity rain")
- `sunrise`: Date
- `sunset`: Date
- `timestamp`: Date (Indexed, default `Date.now`)

### 2. `weather_summaries` (AI Weather Analysis)
Persisted outputs from Agent 2 incorporating RAG intelligence.
- `summary`: String (Detailed summary)
- `trend`: String (Weather trends)
- `riskLevel`: String ("Low", "Medium", "High", "Extreme")
- `recommendation`: Object
  - `travel`: String (Beach, highway advisories)
  - `farming`: String (Arecanut/Coconut/Paddy guidelines)
  - `outdoor`: String (Activity warnings)
  - `safety`: String (Lightning or flood protocols)
- `mood`: String (Atmospheric mood, e.g. "Cosy", "Alert")
- `weatherType`: String ("RAIN", "SUNNY", "CLOUDY", "STORM", "NIGHT", "FOGGY")
- `ragContextUsed`: Array of Strings (references to loaded metadata chunks)
- `timestamp`: Date (Indexed)

### 3. `weather_knowledge_vectors` (Vector Search Index)
- `fileName`: String (Source file name)
- `chunkIndex`: Number (Index offset)
- `text`: String (Chunk contents)
- `embedding`: Array of Numbers (Float values)
- `metadata`: Object (Document attributes)

### 4. `agent_logs` (Telemetry logs)
- `agentName`: String ("CollectorAgent", "AnalystAgent", "ExperienceAgent")
- `status`: String ("SUCCESS", "FAILED", "RUNNING")
- `message`: String (Action summaries)
- `details`: Mixed Object (Latencies, specific error stacks, identifiers)
- `timestamp`: Date (Indexed)

---

## 🔌 API Documentation

### Weather Router (`/api/weather/*`)

| Method | Endpoint | Description | Query Parameters |
| :--- | :--- | :--- | :--- |
| **GET** | `/current` | Current raw metrics + theme specifications | None |
| **GET** | `/history` | Historical raw data values | `days` (default 1) |
| **GET** | `/summary` | Latest AI summary and recommendations | None |
| **GET** | `/forecast` | Calculated 7-day coastal forecast metrics | None |
| **GET** | `/rag-insights`| Metadata of chunks loaded in vector database | None |
| **GET** | `/analytics` | Aggregated datasets for charts (24h, 7d, 30d) | None |

### Admin Router (`/api/admin/*`)

| Method | Endpoint | Description | Request Body / Parameters |
| :--- | :--- | :--- | :--- |
| **POST**| `/run-agent` | Manually execute Agent 1, 2, or 3 | `{ "agentName": "collector" \| "analyst" \| "experience" }` |
| **GET** | `/logs` | Get execution logs (Console tail) | `limit` (default 100) |
| **GET** | `/download-kb/:format`| Downloads knowledge book PDF or DOCX | `:format` ("pdf" \| "docx") |
| **GET** | `/status` | Server and database telemetry status | None |

---

## 🚀 Installation & Local Launch

### 1. Prerequisite configuration
Create a `.env` file in the `backend/` directory:
```env
PORT=5000
MONGODB_URI=mongodb+srv://... (or local mongodb://127.0.0.1:27017/weathermind)
GEMINI_API_KEY=your_gemini_key_here
OPENWEATHER_API_KEY=your_openweather_key_here
```

### 2. Start Backend API & Schedulers
```bash
cd backend
npm install
# Generate PDF/DOCX booklets & seed vectors
npm run generate-docs
npm run seed-rag
# Run express server
npm run dev
```

### 3. Start React Dashboard
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## ☁️ Deployment Guide

### Backend (Railway / Render)
1. Commit the workspace codebase to a private Git repository.
2. Link the repository to Railway/Render.
3. Configure the environment variables in the service dashboard: `GEMINI_API_KEY`, `OPENWEATHER_API_KEY`, and `MONGODB_URI`.
4. Set the Root Directory to `backend`.
5. Start command: `npm start`.

### Frontend (Vercel)
1. Create a new project on Vercel.
2. Link the repository, setting Root Directory to `frontend`.
3. If necessary, configure a proxy redirect or modify the `BACKEND_URL` constant in `frontend/src/App.jsx` to point to your deployed backend domain.
4. Deploy!
