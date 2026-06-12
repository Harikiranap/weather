import React, { useState, useEffect } from 'react';
import { 
  Sun, CloudRain, Cloud, CloudLightning, Wind, Thermometer, Droplets, 
  Compass, Eye, Sunset, Sunrise, Activity, ShieldAlert, Settings, 
  MapPin, HelpCircle, RefreshCw, BarChart2, Calendar, FileText
} from 'lucide-react';
import WeatherBackground from './components/WeatherBackground';
import WeatherCharts from './components/WeatherCharts';
import AdminPanel from './components/AdminPanel';
import Clock from './components/Clock';

const BACKEND_URL = 'http://localhost:5000';
const LAT = 12.9141;
const LON = 74.8560;

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'admin'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Weather state
  const [currentWeather, setCurrentWeather] = useState(null);
  const [experience, setExperience] = useState(null);
  const [aiSummary, setAiSummary] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [ragSample, setRagSample] = useState(null);
  const [lastRefreshed, setLastRefreshed] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch from API endpoints
      const [currentRes, summaryRes, analyticsRes, forecastRes, ragRes] = await Promise.all([
        fetch(`${BACKEND_URL}/api/weather/current`),
        fetch(`${BACKEND_URL}/api/weather/summary`),
        fetch(`${BACKEND_URL}/api/weather/analytics`),
        fetch(`${BACKEND_URL}/api/weather/forecast`),
        fetch(`${BACKEND_URL}/api/weather/rag-insights`)
      ]);

      const currentJson = await currentRes.json();
      const summaryJson = await summaryRes.json();
      const analyticsJson = await analyticsRes.json();
      const forecastJson = await forecastRes.json();
      const ragJson = await ragRes.json();

      if (currentJson.success) {
        setCurrentWeather(currentJson.data);
        setExperience(currentJson.experience);
      }
      if (summaryJson.success) {
        setAiSummary(summaryJson.data);
      }
      if (analyticsJson.success) {
        setAnalytics(analyticsJson);
      }
      if (forecastJson.success) {
        setForecast(forecastJson.data);
      }
      if (ragJson.success) {
        setRagSample(ragJson);
      }
      setLastRefreshed(new Date().toLocaleTimeString());
    } catch (err) {
      console.warn('Backend API connection not available. Using local client simulation.', err);
      // Setup high-fidelity local client simulation so the application works instantly
      setupFallbackData();
    } finally {
      setLoading(false);
    }
  };

  const setupFallbackData = () => {
    // Current Weather Simulation (Monsoon theme default)
    const simulatedCurrent = {
      temperature: 26.4,
      feelsLike: 29.8,
      humidity: 92,
      windSpeed: 24.5,
      windDirection: 235,
      pressure: 1004,
      visibility: 4000,
      uvIndex: 2,
      cloudCoverage: 95,
      rainfall: 8.5,
      weatherCondition: 'Rain',
      weatherDescription: 'moderate rain with active southwest gusts',
      sunrise: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
      sunset: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
      timestamp: new Date().toISOString()
    };

    const simulatedExperience = {
      theme: 'RAIN',
      mood: 'Cosy',
      gradients: { bgStart: '#111827', bgEnd: '#1f2937', accent: '#38bdf8' },
      particles: { count: 80, speed: 4, color: '#a5f3fc', type: 'lines' },
      animations: { rainIntensity: 0.6, windSpeed: 1.5 },
      effects: { glassBlur: 'backdrop-blur-md', droplets: true }
    };

    const simulatedSummary = {
      summary: "Mangalore is experiencing active southwest monsoon conditions. High moisture-carrying winds colliding with the Western Ghats are yielding persistent moderate showers and cooling temperatures.",
      trend: "Barometric pressure remains low at 1004 hPa with wind velocities picking up from the southwest, indicating continuous precipitation cells for the next 12-24 hours.",
      riskLevel: "Medium",
      recommendation: {
        travel: "Exercise caution on NH-66 and Western Ghat routes due to slippery asphalt and reduced visibility. Avoid coastal beaches like Panambur as high swells are active.",
        farming: "Ensure proper water drainage channels in paddy beds. Refrain from applying fertilizers or pesticides to arecanut crops until heavy downpours clear.",
        outdoor: "Limit outdoor activities. Excellent conditions for indoor relaxation, reading, or processing meteorological logs.",
        safety: "If lightning cell develops, follow the 30-30 rule and stay indoors. Unplug electronic home appliances."
      },
      mood: "Cosy",
      weatherType: "RAIN",
      ragContextUsed: [
        "Weather-Knowledge-Base.pdf (Score: 0.88)",
        "Weather-Knowledge-Base.docx (Score: 0.79)"
      ]
    };

    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const todayIndex = new Date().getDay();
    const simulatedForecast = Array.from({ length: 7 }).map((_, i) => {
      const cond = Math.random() > 0.4 ? 'Clouds' : 'Rain';
      return {
        day: dayNames[(todayIndex + i) % 7],
        tempMax: Math.round((28 + Math.random() * 4) * 10) / 10,
        tempMin: Math.round((23 + Math.random() * 3) * 10) / 10,
        condition: cond,
        rainfall: cond === 'Rain' ? Math.round(Math.random() * 20 * 10) / 10 : 0,
        humidity: Math.round(80 + Math.random() * 15)
      };
    });

    // Mock trend analytics
    const dummyAnalytics = {
      analytics24h: Array.from({ length: 24 }).map((_, idx) => ({
        time: `${idx}:00`,
        temp: Math.round((25 + Math.sin(idx / 3.8) * 2) * 10) / 10,
        feelsLike: Math.round((28 + Math.sin(idx / 3.8) * 2.2) * 10) / 10,
        humidity: Math.round(90 - Math.sin(idx / 4) * 8),
        rainfall: Math.random() > 0.6 ? Math.round(Math.random() * 4 * 10) / 10 : 0,
        wind: Math.round((18 + Math.sin(idx / 6) * 5) * 10) / 10
      })),
      analytics7d: Array.from({ length: 7 }).map((_, idx) => ({
        date: ['Jun 06', 'Jun 07', 'Jun 08', 'Jun 09', 'Jun 10', 'Jun 11', 'Jun 12'][idx],
        temp: Math.round((26 + Math.random() * 2) * 10) / 10,
        humidity: Math.round(85 + Math.random() * 10),
        rainfall: Math.round(Math.random() * 25 * 10) / 10,
        wind: Math.round((15 + Math.random() * 10) * 10) / 10
      })),
      analytics30d: Array.from({ length: 30 }).map((_, idx) => ({
        date: `May ${idx + 1}`,
        temp: Math.round((30 + Math.sin(idx / 5) * 3) * 10) / 10,
        humidity: Math.round(75 + Math.sin(idx / 5) * 15),
        rainfall: Math.random() > 0.8 ? Math.round(Math.random() * 30 * 10) / 10 : 0,
        wind: Math.round((12 + Math.random() * 8) * 10) / 10
      }))
    };

    setCurrentWeather(simulatedCurrent);
    setExperience(simulatedExperience);
    setAiSummary(simulatedSummary);
    setForecast(simulatedForecast);
    setAnalytics(dummyAnalytics);
    setLastRefreshed(`${new Date().toLocaleTimeString()} (Offline Mode)`);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getWeatherIcon = (condition) => {
    switch (condition?.toUpperCase()) {
      case 'CLEAR':
        return <Sun className="w-10 h-10 text-amber-400" />;
      case 'RAIN':
      case 'DRIZZLE':
        return <CloudRain className="w-10 h-10 text-sky-400" />;
      case 'THUNDERSTORM':
        return <CloudLightning className="w-10 h-10 text-purple-400 animate-pulse" />;
      case 'FOG':
      case 'MIST':
      case 'HAZE':
        return <Eye className="w-10 h-10 text-slate-600" />;
      default:
        return <Cloud className="w-10 h-10 text-slate-400" />;
    }
  };

  const getRiskBadgeColor = (risk) => {
    switch (risk?.toLowerCase()) {
      case 'low': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'medium': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'high': return 'bg-orange-500/10 text-orange-400 border-orange-500/20 animate-pulse';
      case 'extreme': return 'bg-rose-500/20 text-rose-400 border-rose-500/30 animate-bounce';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  const weatherTheme = experience?.theme || 'SUNNY';

  return (
    <div className="relative min-h-screen w-full bg-slate-50 text-slate-800 overflow-hidden pb-12">
      
      {/* 1. Canvas-Based animated Background theme */}
      <WeatherBackground type={weatherTheme} />

      {/* Main Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        
        {/* Navigation Bar */}
        <header className="glass-panel px-6 py-4 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 shadow-md">
              <Activity className="w-6 h-6 text-slate-900" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900 flex items-center gap-1.5">
                WeatherMind <span className="text-xs font-bold px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">AI PLATFORM</span>
              </h1>
              <p className="text-[10px] text-slate-400">Intelligent Weather Insights Powered by Multi-Agent AI</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Clock />
            {/* View selectors */}
            <div className="flex bg-white/70 p-1 rounded-xl border border-slate-200/60">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  activeTab === 'dashboard' 
                    ? 'bg-slate-900/10 text-slate-900 shadow-inner' 
                    : 'text-slate-400 hover:text-slate-700'
                }`}
              >
                Intelligence Dashboard
              </button>
              <button
                onClick={() => setActiveTab('admin')}
                className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  activeTab === 'admin' 
                    ? 'bg-slate-900/10 text-slate-900 shadow-inner' 
                    : 'text-slate-400 hover:text-slate-700'
                }`}
              >
                Agent Console
              </button>
            </div>

            <button 
              onClick={fetchData}
              className="p-2 bg-white/60 hover:bg-slate-100 text-slate-400 hover:text-slate-700 rounded-xl border border-slate-200/60 transition-all"
              title="Refresh platform variables"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Loading Overlay */}
        {loading && !currentWeather && (
          <div className="h-96 flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-8 h-8 text-sky-400 animate-spin" />
            <p className="text-sm text-slate-400">Syncing AI agent logs and vector databases...</p>
          </div>
        )}

        {/* Dashboard Tab */}
        {!loading && activeTab === 'dashboard' && currentWeather && (
          <main className="space-y-6">
            
            {/* Row 1: Hero Live Card & AI analysis summary */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left 2 Cols: Live Weather + AI insights */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Hero live weather card */}
                <div className="glass-panel p-8 rounded-3xl relative overflow-hidden flex flex-col justify-between min-h-[300px]">
                  
                  {/* Decorative glowing background gradients */}
                  <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500/10 rounded-full filter blur-3xl pointer-events-none" />
                  
                  {/* Header info */}
                  <div className="flex justify-between items-start z-10">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-sky-400" />
                      <span className="text-xs font-bold text-slate-600">Mangalore, Karnataka, India</span>
                    </div>
                    <span className="text-[10px] text-slate-400 bg-white/70 px-2.5 py-1 rounded-full border border-slate-200/60">
                      Last update: {lastRefreshed}
                    </span>
                  </div>

                  {/* Temperature & Icon */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 my-6 z-10">
                    <div className="flex items-baseline gap-2">
                      <span className="text-7xl font-extrabold tracking-tighter text-slate-900">{currentWeather.temperature}</span>
                      <span className="text-3xl font-light text-slate-600">°C</span>
                      <div className="ml-4 text-left">
                        <p className="text-sm text-slate-400">Feels Like</p>
                        <p className="text-lg font-bold text-slate-900">{currentWeather.feelsLike}°C</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 bg-white/70 p-4 rounded-2xl border border-slate-200/60">
                      {getWeatherIcon(currentWeather.weatherCondition)}
                      <div>
                        <p className="text-sm font-bold text-slate-900 capitalize">{currentWeather.weatherCondition}</p>
                        <p className="text-xs text-slate-400 capitalize">{currentWeather.weatherDescription}</p>
                      </div>
                    </div>
                  </div>

                  {/* Primary Metrics Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 pt-6 border-t border-slate-200/60 z-10">
                    {[
                      { icon: <Droplets className="w-4 h-4 text-cyan-400" />, label: 'Humidity', val: `${Math.round(currentWeather.humidity)}%` },
                      { icon: <Wind className="w-4 h-4 text-sky-400" />, label: 'Wind Speed', val: `${Number(currentWeather.windSpeed).toFixed(1)} km/h` },
                      { icon: <Compass className="w-4 h-4 text-indigo-400" />, label: 'Wind Dir', val: `${Math.round(currentWeather.windDirection)}°` },
                      { icon: <Thermometer className="w-4 h-4 text-amber-400" />, label: 'Pressure', val: `${Math.round(currentWeather.pressure)} hPa` },
                      { icon: <Sun className="w-4 h-4 text-yellow-400" />, label: 'Cloud Cover', val: `${Math.round(currentWeather.cloudCoverage)}%` },
                      { icon: <CloudRain className="w-4 h-4 text-sky-500" />, label: 'Precipitation', val: `${Number(currentWeather.rainfall).toFixed(1)} mm` }
                    ].map((m, idx) => (
                      <div key={idx} className="p-3 bg-white/60 rounded-xl border border-slate-200/60 text-center flex flex-col items-center">
                        {m.icon}
                        <span className="text-[10px] text-slate-400 mt-1.5">{m.label}</span>
                        <span className="text-xs font-bold text-slate-700 mt-0.5">{m.val}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* AI weather analyst summary card */}
                {aiSummary && (
                  <div className="glass-panel p-6 rounded-3xl space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-200/60 pb-3">
                      <div className="flex items-center gap-2">
                        <Activity className="w-5 h-5 text-indigo-400" />
                        <h3 className="text-lg font-bold text-slate-900">AI Analyst Insight</h3>
                      </div>
                      <span className={`text-[10px] font-bold px-3 py-1 rounded-full border ${getRiskBadgeColor(aiSummary.riskLevel)}`}>
                        Risk Level: {aiSummary.riskLevel}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                      <div className="md:col-span-3 space-y-3">
                        <h4 className="text-xs font-bold text-sky-300 uppercase tracking-wider">Meteorological Evaluation</h4>
                        <p className="text-sm text-slate-700 leading-relaxed font-light">{aiSummary.summary}</p>
                        <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-wider pt-2">Atmospheric Trends</h4>
                        <p className="text-xs text-slate-400 leading-relaxed font-light">{aiSummary.trend}</p>
                      </div>

                      {/* RAG Context logs */}
                      <div className="md:col-span-2 p-4 rounded-2xl bg-gradient-to-br from-indigo-50 to-sky-50 border border-indigo-100 flex flex-col justify-between">
                        <div>
                          <span className="text-[10px] font-bold text-indigo-600 uppercase block mb-2 tracking-wider flex items-center gap-1">
                            <FileText className="w-3.5 h-3.5" /> RAG Knowledge Context
                          </span>
                          <p className="text-[10px] text-slate-600 leading-normal mb-4">
                            Cognitive search retrieved local Mangalore meteorological patterns to guide decisions and minimize hallucinations.
                          </p>
                        </div>
                        <div className="space-y-1.5">
                          <span className="text-[9px] font-mono text-slate-400 uppercase block">Injected References</span>
                          {aiSummary.ragContextUsed && aiSummary.ragContextUsed.length > 0 ? (
                            aiSummary.ragContextUsed.map((ctx, idx) => (
                              <div key={idx} className="text-[9px] font-mono bg-white p-1.5 rounded text-indigo-600 border border-indigo-100/50 shadow-sm flex justify-between">
                                <span className="truncate font-semibold">{ctx.split(' ')[0]}</span>
                                <span className="text-slate-500">{ctx.split(' ').slice(1).join(' ')}</span>
                              </div>
                            ))
                          ) : (
                            <div className="text-[9px] font-mono bg-white p-1.5 rounded text-slate-500 italic border border-slate-200/50 shadow-sm">No context mapped. Running fallback guidelines.</div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

              </div>

              {/* Right Col: Risk & Specific Recommendations */}
              <div className="space-y-6">
                
                {/* Risk alerts block */}
                {aiSummary && (
                  <div className={`p-6 rounded-3xl border flex flex-col justify-between h-full min-h-[300px] bg-gradient-to-br from-indigo-50 to-sky-50 border-indigo-100`}>
                    <div>
                      <div className="flex items-center gap-2 text-slate-800 mb-4">
                        <ShieldAlert className="w-5 h-5 text-amber-400" />
                        <h3 className="text-md font-bold">Advisory & Risks</h3>
                      </div>
                      
                      <div className="space-y-4 text-xs font-light leading-relaxed">
                        <div>
                          <span className="font-bold text-slate-700 block mb-1">Safety Protocols</span>
                          <p className="text-slate-600">{aiSummary.recommendation?.safety || "Standard caution advised. Standard coastal storm procedures apply."}</p>
                        </div>
                        <div>
                          <span className="font-bold text-slate-700 block mb-1">Travel Alert</span>
                          <p className="text-slate-600">{aiSummary.recommendation?.travel || "Standard travel precautions. Safe commutes expected."}</p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 pt-4 border-t border-slate-200/60 text-[10px] text-slate-400 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-amber-400" />
                      <span>Updates align with the local micro-climate forecast.</span>
                    </div>
                  </div>
                )}

                {/* Recommendations Widget (Farming/Outdoor) */}
                {aiSummary && (
                  <div className="glass-panel p-6 rounded-3xl space-y-4">
                    <h3 className="text-sm font-bold text-slate-700 border-b border-slate-200/60 pb-2">Activity & Agri Recommendations</h3>
                    
                    <div className="space-y-4">
                      {/* Farming guidance */}
                      <div className="p-3 bg-white/60 rounded-xl border border-slate-200/60">
                        <span className="text-[10px] font-bold text-emerald-400 block mb-1">AGRICULTURE (MANGALORE FOCUS)</span>
                        <p className="text-xs text-slate-600 leading-normal font-light">{aiSummary.recommendation?.farming}</p>
                      </div>

                      {/* Outdoor guide */}
                      <div className="p-3 bg-white/60 rounded-xl border border-slate-200/60">
                        <span className="text-[10px] font-bold text-sky-400 block mb-1">OUTDOOR ACTIVITIES & SPORTS</span>
                        <p className="text-xs text-slate-600 leading-normal font-light">{aiSummary.recommendation?.outdoor}</p>
                      </div>
                    </div>
                  </div>
                )}

              </div>

            </div>

            {/* Row 2: Charts trends */}
            <div className="w-full">
              <WeatherCharts analytics={analytics} />
            </div>

            {/* Row 3: Forecast & Timeline metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Left 2 Cols: 7-day forecast */}
              <div className="glass-panel p-6 rounded-3xl md:col-span-2">
                <h3 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-indigo-400" /> 7-Day Coastal Forecast
                </h3>
                <p className="text-xs text-slate-400 mb-6">Calculated seasonal fluctuations for Mangalore port and region</p>

                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
                  {forecast.map((fc, idx) => (
                    <div key={idx} className={`p-3 rounded-2xl flex flex-col justify-between items-center text-center ${
                      idx === 0 
                        ? 'bg-indigo-50 border border-indigo-400 shadow-md ring-2 ring-indigo-400/20' 
                        : 'bg-white/60 border border-slate-200/60'
                    }`}>
                      <span className={`text-[10px] font-semibold ${idx === 0 ? 'text-indigo-600 font-bold' : 'text-slate-600'}`}>
                        {idx === 0 ? 'Today' : fc.day.substring(0, 3)}
                      </span>
                      <div className="my-2">{getWeatherIcon(fc.condition)}</div>
                      <div className="flex gap-1.5 text-xs">
                        <span className="font-bold text-slate-800">{Math.round(fc.tempMax)}°</span>
                        <span className="text-slate-400">{Math.round(fc.tempMin)}°</span>
                      </div>
                      <span className="text-[8px] text-slate-400 mt-2">{fc.condition}</span>
                      {fc.rainfall > 0 && (
                        <span className="text-[8px] text-sky-400 font-bold mt-0.5">{fc.rainfall}mm</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Col: Timeline/Sun details */}
              <div className="glass-panel p-6 rounded-3xl flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <Compass className="w-5 h-5 text-indigo-400" /> Solar & Marine Timing
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 rounded-xl bg-white/60 border border-slate-200/60">
                      <div className="flex items-center gap-3">
                        <Sunrise className="w-5 h-5 text-yellow-400" />
                        <div>
                          <span className="text-[10px] text-slate-400 block">Sunrise</span>
                          <span className="text-xs font-bold text-slate-700">
                            {currentWeather.sunrise ? new Date(currentWeather.sunrise).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '06:04 AM'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Sunset className="w-5 h-5 text-orange-400" />
                        <div>
                          <span className="text-[10px] text-slate-400 block">Sunset</span>
                          <span className="text-xs font-bold text-slate-700">
                            {currentWeather.sunset ? new Date(currentWeather.sunset).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '06:48 PM'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-white/60 border border-slate-200/60 text-xs font-light">
                      <span className="font-bold text-slate-700 block mb-1">Atmospheric Mood</span>
                      <p className="text-slate-400">
                        Current mood is flagged as <span className="font-bold text-sky-400">{experience?.mood || 'Peaceful'}</span>, matching visual animations and rainfall patterns.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="text-[9px] text-slate-400 italic mt-6 text-center">
                  Coordinates: Lat {LAT}, Lon {LON} | WeatherMind AI Core V1.0.0
                </div>
              </div>

            </div>

          </main>
        )}

        {/* Admin Console Tab */}
        {!loading && activeTab === 'admin' && (
          <main className="space-y-6">
            <div className="glass-panel p-6 rounded-2xl">
              <h2 className="text-xl font-bold text-slate-900 mb-2">Multi-Agent Management Console</h2>
              <p className="text-xs text-slate-400">Execute background agents, download meteorological PDFs, and track execution logs.</p>
            </div>
            <AdminPanel backendUrl={BACKEND_URL} />
          </main>
        )}

      </div>
      
      {/* Footer */}
      <footer className="mt-16 text-center text-xs text-slate-400 border-t border-slate-200/60 pt-6 max-w-7xl mx-auto px-4">
        <p>© 2026 WeatherMind AI</p>
       </footer>

    </div>
  );
}
