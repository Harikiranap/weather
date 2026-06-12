import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  LineChart,
  Line,
  CartesianGrid
} from 'recharts';

export default function WeatherCharts({ analytics }) {
  const [timeframe, setTimeframe] = useState('24h'); // '24h' | '7d' | '30d'
  const [metric, setMetric] = useState('temp');      // 'temp' | 'rain' | 'humidity' | 'wind'

  if (!analytics) return <div className="h-64 flex items-center justify-center">Loading trend data...</div>;

  const getData = () => {
    if (timeframe === '7d') return analytics.analytics7d || [];
    if (timeframe === '30d') return analytics.analytics30d || [];
    return analytics.analytics24h || [];
  };

  const currentData = getData();

  const getChartConfig = () => {
    switch (metric) {
      case 'temp':
        return {
          color: '#fbbf24',
          dataKey: 'temp',
          name: 'Temperature (°C)',
          fillColor: 'rgba(251, 191, 36, 0.15)',
          type: 'area'
        };
      case 'rain':
        return {
          color: '#38bdf8',
          dataKey: 'rainfall',
          name: 'Rainfall (mm)',
          fillColor: 'rgba(56, 189, 248, 0.25)',
          type: 'bar'
        };
      case 'humidity':
        return {
          color: '#34d399',
          dataKey: 'humidity',
          name: 'Humidity (%)',
          fillColor: 'rgba(52, 211, 153, 0.15)',
          type: 'line'
        };
      case 'wind':
        return {
          color: '#a78bfa',
          dataKey: 'wind',
          name: 'Wind Speed (km/h)',
          fillColor: 'rgba(167, 139, 250, 0.15)',
          type: 'line'
        };
      default:
        return {};
    }
  };

  const config = getChartConfig();

  // Custom tooltips with glassmorphism matching styling standards
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="glass-panel p-3 rounded-lg text-xs border border-slate-300/80 shadow-lg">
          <p className="font-semibold text-slate-600">{timeframe === '24h' ? data.time : data.date}</p>
          <p className="text-sm font-bold mt-1" style={{ color: config.color }}>
            {payload[0].name}: {payload[0].value} {metric === 'temp' ? '°C' : metric === 'rain' ? 'mm' : metric === 'humidity' ? '%' : 'km/h'}
          </p>
          {metric === 'temp' && data.feelsLike && (
            <p className="text-slate-400 mt-0.5">Feels Like: {data.feelsLike}°C</p>
          )}
          {data.rainfall > 0 && metric !== 'rain' && (
            <p className="text-sky-400 mt-0.5">Precipitation: {data.rainfall} mm</p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-panel p-6 rounded-2xl w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h3 className="text-lg font-bold text-slate-800">Historical & Real-time Trends</h3>
          <p className="text-xs text-slate-400">Microclimatic charts for Mangalore, Karnataka</p>
        </div>
        
        {/* Selectors */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Metric selector */}
          <div className="flex rounded-lg bg-white/60 p-1 border border-slate-200/60">
            {[
              { id: 'temp', label: 'Temp' },
              { id: 'rain', label: 'Rain' },
              { id: 'humidity', label: 'Humidity' },
              { id: 'wind', label: 'Wind' }
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setMetric(m.id)}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                  metric === m.id
                    ? 'bg-gradient-to-r from-sky-500 to-indigo-500 text-slate-900 shadow-md'
                    : 'text-slate-400 hover:text-slate-700'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Timeframe Selector */}
          <div className="flex rounded-lg bg-white/60 p-1 border border-slate-200/60">
            {[
              { id: '24h', label: '24 Hours' },
              { id: '7d', label: '7 Days' },
              { id: '30d', label: '30 Days' }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTimeframe(t.id)}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                  timeframe === t.id
                    ? 'bg-gradient-to-r from-sky-500 to-indigo-500 text-slate-900 shadow-md'
                    : 'text-slate-400 hover:text-slate-700'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {currentData.length === 0 ? (
        <div className="h-64 flex flex-col items-center justify-center text-slate-400 text-sm">
          <p>No data recorded for this timeframe yet.</p>
          <p className="text-xs mt-1">Please ensure Collector agent is running.</p>
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {config.type === 'area' ? (
              <AreaChart data={currentData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={config.color} stopOpacity={0.4}/>
                    <stop offset="95%" stopColor={config.color} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey={timeframe === '24h' ? 'time' : 'date'} 
                  stroke="#334155" 
                  style={{ fontSize: '10px' }}
                  tickLine={false}
                />
                <YAxis 
                  stroke="#334155" 
                  style={{ fontSize: '10px' }}
                  tickLine={false}
                  domain={['auto', 'auto']}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area 
                  type="monotone" 
                  dataKey={config.dataKey} 
                  name={config.name} 
                  stroke={config.color} 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#chartGradient)" 
                />
              </AreaChart>
            ) : config.type === 'bar' ? (
              <BarChart data={currentData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <XAxis 
                  dataKey={timeframe === '24h' ? 'time' : 'date'} 
                  stroke="#334155" 
                  style={{ fontSize: '10px' }}
                  tickLine={false}
                />
                <YAxis 
                  stroke="#334155" 
                  style={{ fontSize: '10px' }}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar 
                  dataKey={config.dataKey} 
                  name={config.name} 
                  fill={config.color} 
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            ) : (
              <LineChart data={currentData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <XAxis 
                  dataKey={timeframe === '24h' ? 'time' : 'date'} 
                  stroke="#334155" 
                  style={{ fontSize: '10px' }}
                  tickLine={false}
                />
                <YAxis 
                  stroke="#334155" 
                  style={{ fontSize: '10px' }}
                  tickLine={false}
                  domain={[0, 100]}
                />
                <Tooltip content={<CustomTooltip />} />
                <Line 
                  type="monotone" 
                  dataKey={config.dataKey} 
                  name={config.name} 
                  stroke={config.color} 
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
