import React, { useState, useEffect } from 'react';
import { Play, Download, Terminal, Database, Cpu, ShieldAlert, CheckCircle, RefreshCw } from 'lucide-react';

export default function AdminPanel({ backendUrl }) {
  const [logs, setLogs] = useState([]);
  const [status, setStatus] = useState(null);
  const [runningAgent, setRunningAgent] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchLogsAndStatus = async () => {
    try {
      setRefreshing(true);
      const [logsRes, statusRes] = await Promise.all([
        fetch(`${backendUrl}/api/admin/logs?limit=15`),
        fetch(`${backendUrl}/api/admin/status`)
      ]);

      const logsJson = await logsRes.json();
      const statusJson = await statusRes.json();

      if (logsJson.success) setLogs(logsJson.data);
      if (statusJson.success) setStatus(statusJson.status);
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLogsAndStatus();
    const interval = setInterval(fetchLogsAndStatus, 15000);
    return () => clearInterval(interval);
  }, [backendUrl]);

  const triggerAgent = async (agentName) => {
    try {
      setRunningAgent(agentName);
      const res = await fetch(`${backendUrl}/api/admin/run-agent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentName })
      });
      const data = await res.json();
      
      if (data.success) {
        alert(`${agentName.toUpperCase()} Agent triggered successfully!`);
      } else {
        alert(`Failed to trigger agent: ${data.message}`);
      }
      fetchLogsAndStatus();
    } catch (error) {
      alert(`Network error: ${error.message}`);
    } finally {
      setRunningAgent(null);
    }
  };

  const handleDownload = (format) => {
    window.open(`${backendUrl}/api/admin/download-kb/${format}`, '_blank');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
      
      {/* 1. Control Panel */}
      <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Cpu className="text-sky-400 w-5 h-5" /> Agent Control Hub
            </h3>
            <button 
              onClick={fetchLogsAndStatus} 
              disabled={refreshing}
              className="p-1 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-all"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
          <p className="text-xs text-slate-400 mb-6">Manually dispatch or schedule cognitive multi-agent modules.</p>

          <div className="space-y-4">
            {[
              { id: 'collector', name: 'Agent 1: Collector Agent', desc: 'Fetches raw conditions from OpenWeatherMap & logs to DB.' },
              { id: 'analyst', name: 'Agent 2: AI Analyst Agent', desc: 'Reads data, embeds inputs, retrieves RAG context, calls Gemini.' },
              { id: 'experience', name: 'Agent 3: Experience Agent', desc: 'Evaluates mood & sets frontend visual theme configuration.' }
            ].map((agent) => (
              <div key={agent.id} className="p-4 rounded-xl bg-white/60 border border-slate-200/60 hover:border-slate-300/80 transition-all">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs font-semibold text-slate-700">{agent.name}</span>
                  <button
                    onClick={() => triggerAgent(agent.id)}
                    disabled={runningAgent !== null}
                    className="flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 disabled:opacity-40 text-slate-900 text-[10px] font-bold rounded-lg transition-all shadow-md"
                  >
                    <Play className="w-3 h-3 fill-current" /> 
                    {runningAgent === agent.id ? 'Running...' : 'Trigger'}
                  </button>
                </div>
                <p className="text-[10px] text-slate-400">{agent.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Documentation / Manual Downloads */}
        <div className="mt-8 pt-6 border-t border-slate-200/60">
          <h4 className="text-xs font-bold text-slate-600 mb-3 flex items-center gap-1.5">
            <Download className="w-4 h-4 text-sky-400" /> Knowledge Base Manuals
          </h4>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleDownload('pdf')}
              className="flex items-center justify-center gap-1.5 py-2 px-3 bg-white hover:bg-slate-700 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200/60 transition-all"
            >
              Download PDF
            </button>
            <button
              onClick={() => handleDownload('docx')}
              className="flex items-center justify-center gap-1.5 py-2 px-3 bg-white hover:bg-slate-700 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200/60 transition-all"
            >
              Download DOCX
            </button>
          </div>
        </div>
      </div>

      {/* 2. System status */}
      <div className="glass-panel p-6 rounded-2xl">
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Database className="text-indigo-400 w-5 h-5" /> Telemetry Diagnostics
        </h3>
        <p className="text-xs text-slate-400 mb-6">Real-time status monitor of microservices and APIs.</p>

        {status ? (
          <div className="space-y-4 text-xs">
            <div className="flex justify-between items-center p-2.5 rounded-lg bg-white/60">
              <span className="text-slate-400">Database Status</span>
              <span className="flex items-center gap-1 font-semibold text-emerald-400">
                <CheckCircle className="w-3.5 h-3.5" /> Connected
              </span>
            </div>
            <div className="flex justify-between items-center p-2.5 rounded-lg bg-white/60">
              <span className="text-slate-400">Gemini Generative API</span>
              <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                status.geminiAPIStatus === 'CONFIGURED' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
              }`}>
                {status.geminiAPIStatus}
              </span>
            </div>
            <div className="flex justify-between items-center p-2.5 rounded-lg bg-white/60">
              <span className="text-slate-400">OpenWeather API Service</span>
              <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                status.openWeatherAPIStatus === 'CONFIGURED' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
              }`}>
                {status.openWeatherAPIStatus}
              </span>
            </div>
            
            <div className="border-t border-slate-200/60 pt-4 mt-2">
              <span className="text-xs font-bold text-slate-600 block mb-2">DB Record Telemetry</span>
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div className="p-2.5 rounded bg-white/60 border border-slate-200/60">
                  <span className="text-slate-400 block">Raw Records</span>
                  <span className="text-sm font-bold text-slate-700">{status.records.rawWeatherData}</span>
                </div>
                <div className="p-2.5 rounded bg-white/60 border border-slate-200/60">
                  <span className="text-slate-400 block">AI Summaries</span>
                  <span className="text-sm font-bold text-slate-700">{status.records.weatherSummaries}</span>
                </div>
                <div className="p-2.5 rounded bg-white/60 border border-slate-200/60">
                  <span className="text-slate-400 block">RAG Vectors</span>
                  <span className="text-sm font-bold text-slate-700">{status.records.ragVectorsIndexed}</span>
                </div>
                <div className="p-2.5 rounded bg-white/60 border border-slate-200/60">
                  <span className="text-slate-400 block">Agent Failures</span>
                  <span className={`text-sm font-bold ${status.records.agentFailuresLogged > 0 ? 'text-rose-400' : 'text-slate-700'}`}>
                    {status.records.agentFailuresLogged}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-48 flex items-center justify-center text-slate-400 text-xs">
            Awaiting system statistics...
          </div>
        )}
      </div>

      {/* 3. Execution Logs Console */}
      <div className="glass-panel p-6 rounded-2xl flex flex-col h-full min-h-[350px]">
        <h3 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-2">
          <Terminal className="text-rose-400 w-5 h-5" /> Agent Logger Stream
        </h3>
        <p className="text-xs text-slate-400 mb-4 font-mono">tail -n 15 agent_logs</p>

        <div className="flex-1 bg-slate-100/60 border border-slate-200/60 rounded-xl p-3 overflow-y-auto font-mono text-[10px] space-y-2.5 max-h-[260px] scrollbar-thin">
          {logs.length === 0 ? (
            <div className="text-slate-400 italic text-center pt-8">Console empty. Run agents to view output logs.</div>
          ) : (
            logs.map((log) => {
              const dateStr = new Date(log.timestamp).toLocaleTimeString();
              const isSuccess = log.status === 'SUCCESS';
              
              return (
                <div key={log._id} className="border-b border-slate-200/60 pb-1.5 last:border-b-0">
                  <div className="flex justify-between items-center text-[9px] mb-0.5">
                    <span className="text-indigo-400">{dateStr} - {log.agentName}</span>
                    <span className={`px-1 py-0.2 rounded font-bold text-[8px] ${
                      isSuccess ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                    }`}>
                      {log.status}
                    </span>
                  </div>
                  <p className="text-slate-600 break-words leading-relaxed">{log.message}</p>
                </div>
              );
            })
          )}
        </div>
      </div>

    </div>
  );
}
