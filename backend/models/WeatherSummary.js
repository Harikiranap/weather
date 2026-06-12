import mongoose from 'mongoose';

const weatherSummarySchema = new mongoose.Schema({
  summary: { type: String, required: true },
  trend: { type: String, required: true },
  riskLevel: { type: String, required: true }, // Low, Medium, High, Extreme
  recommendation: {
    travel: { type: String, default: "" },
    farming: { type: String, default: "" },
    outdoor: { type: String, default: "" },
    safety: { type: String, default: "" }
  },
  mood: { type: String, required: true },       // Cosy, Energetic, Gloomy, Alert, Peaceful etc.
  weatherType: { type: String, required: true }, // RAIN, SUNNY, CLOUDY, STORM, NIGHT, FOGGY
  analysisPeriod: { type: String, default: "Last 24 Hours" },
  ragContextUsed: [{ type: String }],
  timestamp: { type: Date, default: Date.now, index: true }
});

const WeatherSummary = mongoose.model('WeatherSummary', weatherSummarySchema, 'weather_summaries');
export default WeatherSummary;
