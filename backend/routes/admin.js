import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import AgentLog from '../models/AgentLog.js';
import KnowledgeVector from '../models/KnowledgeVector.js';
import RawWeatherData from '../models/RawWeatherData.js';
import WeatherSummary from '../models/WeatherSummary.js';
import { runCollectorAgent } from '../agents/collector.js';
import { runAnalystAgent } from '../agents/analyst.js';
import { runExperienceAgent } from '../agents/experience.js';

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const kbDir = path.resolve(__dirname, '../../knowledge-base');

/**
 * @route   POST /api/admin/run-agent
 * @desc    Manually trigger agent execution
 */
router.post('/run-agent', async (req, res) => {
  const { agentName } = req.body;
  console.log(`[Admin API] Manual trigger requested for agent: ${agentName}`);

  try {
    let result;
    if (agentName === 'collector') {
      result = await runCollectorAgent();
    } else if (agentName === 'analyst') {
      result = await runAnalystAgent();
    } else if (agentName === 'experience') {
      result = await runExperienceAgent();
    } else {
      return res.status(400).json({ success: false, message: `Unknown agent: ${agentName}` });
    }

    res.json({
      success: true,
      message: `${agentName} Agent ran successfully.`,
      data: result
    });
  } catch (error) {
    res.status(500).json({ success: false, message: `Agent failed to run: ${error.message}` });
  }
});

/**
 * @route   GET /api/admin/logs
 * @desc    Get agent execution logs
 */
router.get('/logs', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const logs = await AgentLog.find().sort({ timestamp: -1 }).limit(limit);
    res.json({
      success: true,
      count: logs.length,
      data: logs
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * @route   GET /api/admin/download-kb/:format
 * @desc    Download the Weather Knowledge Base manual in PDF or DOCX format
 */
router.get('/download-kb/:format', (req, res) => {
  const { format } = req.params;
  let filename = '';

  if (format === 'pdf') {
    filename = 'Weather-Knowledge-Base.pdf';
  } else if (format === 'docx') {
    filename = 'Weather-Knowledge-Base.docx';
  } else {
    return res.status(400).json({ success: false, message: 'Invalid file format. Choose pdf or docx.' });
  }

  const filePath = path.join(kbDir, filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ 
      success: false, 
      message: `File ${filename} not found. Please verify knowledge-base documents are generated.` 
    });
  }

  res.download(filePath, filename, (err) => {
    if (err) {
      console.error(`[Download Error] Error sending file ${filename}:`, err);
      if (!res.headersSent) {
        res.status(500).json({ success: false, message: 'Failed to download file.' });
      }
    }
  });
});

/**
 * @route   GET /api/admin/status
 * @desc    Get system status diagnostics
 */
router.get('/status', async (req, res) => {
  try {
    const dbConnected = mongoose.connection.readyState === 1;
    const rawCount = await RawWeatherData.countDocuments({});
    const summaryCount = await WeatherSummary.countDocuments({});
    const vectorCount = await KnowledgeVector.countDocuments({});
    const errorLogsCount = await AgentLog.countDocuments({ status: 'FAILED' });

    res.json({
      success: true,
      status: {
        databaseConnected: dbConnected,
        geminiAPIStatus: (process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY) ? 'CONFIGURED' : 'UNCONFIGURED',
        openWeatherAPIStatus: process.env.OPENWEATHER_API_KEY ? 'CONFIGURED' : 'UNCONFIGURED',
        records: {
          rawWeatherData: rawCount,
          weatherSummaries: summaryCount,
          ragVectorsIndexed: vectorCount,
          agentFailuresLogged: errorLogsCount
        },
        uptimeSeconds: Math.floor(process.uptime())
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

import mongoose from 'mongoose'; // ensuring mongoose is imported

export default router;
