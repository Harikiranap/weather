import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cron from 'node-cron';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from './config/db.js';
import weatherRoutes from './routes/weather.js';
import adminRoutes from './routes/admin.js';

// Agents & Seeders
import { runCollectorAgent } from './agents/collector.js';
import { runAnalystAgent } from './agents/analyst.js';
import { seedHistoricalWeather } from './scripts/seedHistory.js';
import { processDocument } from './rag/documentProcessor.js';
import { getEmbedding } from './rag/ragPipeline.js';
import KnowledgeVector from './models/KnowledgeVector.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const workspaceDir = path.resolve(__dirname, '..');
const kbDir = path.join(workspaceDir, 'knowledge-base');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/weather', weatherRoutes);
app.use('/api/admin', adminRoutes);

// Root Endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to WeatherMind AI Backend API',
    status: 'online',
    version: '1.0.0'
  });
});

// Self-contained startup orchestration
async function initializeSystem() {
  console.log('[System Init] Starting WeatherMind platform initialization...');
  
  // 1. Check & Generate Knowledge Base Files if missing
  const pdfPath = path.join(kbDir, 'Weather-Knowledge-Base.pdf');
  const docxPath = path.join(kbDir, 'Weather-Knowledge-Base.docx');
  
  if (!fs.existsSync(pdfPath) || !fs.existsSync(docxPath)) {
    console.log('[System Init] Knowledge documents missing. Triggering generation...');
    try {
      const { exec } = await import('child_process');
      const genScript = path.join(__dirname, 'scripts/generateKnowledgeBase.js');
      await new Promise((resolve, reject) => {
        exec(`node ${genScript}`, (err, stdout, stderr) => {
          if (err) {
            console.error('[System Init Error] Failed to generate docs:', stderr);
            reject(err);
          } else {
            console.log(stdout.trim());
            resolve();
          }
        });
      });
    } catch (err) {
      console.error('[System Init Warning] Could not auto-generate files:', err.message);
    }
  }

  // 2. Check & Seed Knowledge vectors
  try {
    const vectorCount = await KnowledgeVector.countDocuments({});
    if (vectorCount === 0 && fs.existsSync(pdfPath)) {
      console.log('[System Init] Vector database empty. Processing documents and embedding chunks...');
      
      const pdfChunks = await processDocument(pdfPath);
      const docxChunks = await processDocument(docxPath);
      const allChunks = [...pdfChunks, ...docxChunks];
      
      console.log(`[System Init] Creating embeddings for ${allChunks.length} chunks...`);
      for (let i = 0; i < allChunks.length; i++) {
        const chunk = allChunks[i];
        try {
          const embedding = await getEmbedding(chunk.text);
          await KnowledgeVector.create({
            fileName: chunk.fileName,
            chunkIndex: chunk.chunkIndex,
            text: chunk.text,
            embedding,
            metadata: { category: chunk.fileName.includes('pdf') ? 'technical_pdf' : 'administrative_docx' }
          });
        } catch (embErr) {
          console.warn(`[System Init Warning] Failed to embed chunk ${i}:`, embErr.message);
        }
      }
      console.log('[System Init] RAG vector indexing complete!');
    }
  } catch (error) {
    console.error('[System Init Error] Vector seeding failed:', error.message);
  }

  // 3. Seed historical weather if empty
  try {
    await seedHistoricalWeather();
  } catch (error) {
    console.error('[System Init Error] Historical weather seeding failed:', error.message);
  }

  // 4. Run initial Collector & Analyst agent execution on start to ensure immediate fresh dashboard data
  // try {
  //   console.log('[System Init] Executing startup run for Collector and Analyst agents...');
  //   await runCollectorAgent();
  //   await runAnalystAgent();
  //   console.log('[System Init] Startup agent run successfully completed.');
  // } catch (error) {
  //   console.error('[System Init Warning] Startup agent execution encountered an issue:', error.message);
  // }
}

// Start Server
app.listen(PORT, async () => {
  console.log(`[Server] Express server running on port: ${PORT}`);
  
  // Connect database
  await connectDB();
  
  // Run startup seeder/builder routines
  await initializeSystem();

  // Setup cron jobs
  // Agent 1: Fetch raw weather every 60 minutes
  cron.schedule('0 * * * *', async () => {
    console.log('[Cron Scheduler] Triggering Weather Data Collection Agent (Agent 1)...');
    try {
      await runCollectorAgent();
    } catch (err) {
      console.error('[Cron Scheduler Error] Agent 1 failed:', err.message);
    }
  });

  // Agent 2: Run AI analysis hourly (at minute 1) to ingest new weather logs
  cron.schedule('1 * * * *', async () => {
    console.log('[Cron Scheduler] Triggering AI Weather Analyst Agent (Agent 2)...');
    try {
      await runAnalystAgent();
    } catch (err) {
      console.error('[Cron Scheduler Error] Agent 2 failed:', err.message);
    }
  });

  console.log('[Cron Scheduler] Automated agent cron patterns registered (Every 60 minutes).');
});
