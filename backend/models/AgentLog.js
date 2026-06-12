import mongoose from 'mongoose';

const agentLogSchema = new mongoose.Schema({
  agentName: { type: String, required: true }, // CollectorAgent, AnalystAgent, ExperienceAgent
  status: { type: String, required: true },    // SUCCESS, FAILED, RUNNING
  message: { type: String, default: "" },
  details: { type: mongoose.Schema.Types.Mixed, default: {} },
  timestamp: { type: Date, default: Date.now, index: true }
});

const AgentLog = mongoose.model('AgentLog', agentLogSchema, 'agent_logs');
export default AgentLog;
