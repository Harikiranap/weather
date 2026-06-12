import { executeWithFallback } from '../services/geminiService.js';
import RawWeatherData from '../models/RawWeatherData.js';
import WeatherSummary from '../models/WeatherSummary.js';
import AgentLog from '../models/AgentLog.js';
import { retrieveRelevantContext } from '../rag/ragPipeline.js';
import dotenv from 'dotenv';

dotenv.config();

const hasKeys = process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY;

// Mock rule-based analyst fallback if Gemini API is not configured
function runRuleBasedAnalyst(latest, stats) {
  let riskLevel = 'Low';
  let weatherType = 'SUNNY';
  let mood = 'Peaceful';
  let summary = 'The weather in Mangalore is currently calm and warm. Ideal for outdoor activities.';
  let trend = 'Stable weather conditions over the last 24 hours with mild temperatures.';
  let travel = 'Perfect time to visit local beaches like Panambur or Tannirbhavi. Sea state is calm.';
  let farming = 'Ensure regular irrigation for coconut and arecanut palms during the dry spell.';
  let outdoor = 'Excellent conditions for evening coastal strolls or local sight-seeing.';
  let safety = 'Standard weather. Remain hydrated as temperatures range near normal limits.';

  const cond = latest.weatherCondition.toLowerCase();
  
  if (cond.includes('rain') || cond.includes('drizzle')) {
    weatherType = 'RAIN';
    mood = 'Cosy';
    riskLevel = 'Medium';
    summary = `Mangalore is experiencing active rain showers. Temperature is around ${latest.temperature}°C, with high relative humidity of ${latest.humidity}%.`;
    trend = 'Increasing rainfall frequency aligned with active coastal monsoon currents.';
    travel = 'Expect wet road surfaces and minor delays. Keep umbrellas and rain gear handy.';
    farming = 'Inspect drainage paths in paddy fields. Avoid pesticide sprays during downpours.';
    outdoor = 'Keep outdoor excursions brief. Indoor dining or reading near windows is recommended.';
    safety = 'Drive carefully due to wet roads and reduced visibility on the coastal highway.';
  } else if (cond.includes('thunder') || latest.rainfall > 8) {
    weatherType = 'STORM';
    mood = 'Alert';
    riskLevel = 'High';
    summary = `Severe thunderstorms are impacting Mangalore. High wind speeds of ${latest.windSpeed} km/h and heavy rainfall of ${latest.rainfall}mm logged.`;
    trend = 'Unstable convective cycles causing rapid development of thunder cells.';
    travel = 'Postpone non-essential travel. Avoid driving near low-lying waterlogged areas.';
    farming = 'Provide physical support to young banana plants. Clear blockages in agricultural water canals.';
    outdoor = 'Avoid all outdoor activities. Stay indoors immediately.';
    safety = 'Apply the 30-30 lightning rule. Unplug sensitive electrical devices in the house.';
  } else if (cond.includes('cloud')) {
    weatherType = 'CLOUDY';
    mood = 'Peaceful';
    summary = `Overcast conditions over Mangalore. Temperatures are pleasant at ${latest.temperature}°C with clouds covering ${latest.cloudCoverage}% of the sky.`;
    trend = 'Cloud cover has increased over the last 12 hours due to coastal winds.';
    travel = 'Comfortable weather for commuting. Great for local sightseeing under shade.';
    farming = 'Good conditions for field preparation and weed removal operations.';
    outdoor = 'Favorable conditions for walking or outdoor games without direct sun glare.';
    safety = 'No active threats. Standard coastal humidity guidelines apply.';
  } else if (cond.includes('fog') || cond.includes('mist') || cond.includes('haze')) {
    weatherType = 'FOGGY';
    mood = 'Gloomy';
    summary = 'Hazy and misty conditions observed, reducing coastal visibility.';
    trend = 'Radiational cooling causing surface mist in the early hours.';
    travel = 'Drive with fog lights on. Caution advised on national highways early morning.';
    farming = 'Haze is harmless for crops. Monitor humidity levels to detect early leaf mold.';
    outdoor = 'Wait for fog to lift in the morning before starting outdoor runs.';
    safety = 'Keep high beam lights active when driving in dense fog. Keep safe distance.';
  } else if (new Date().getHours() < 6 || new Date().getHours() > 18) {
    weatherType = 'NIGHT';
    mood = 'Peaceful';
    summary = `Clear night sky over Mangalore. Temperature is cool at ${latest.temperature}°C.`;
    trend = 'Diurnal cooling cycle active.';
    travel = 'Clear driving conditions. Enjoy cool night breezes along the marine drives.';
    farming = 'No nighttime agricultural activities needed.';
    outdoor = 'Perfect for stargazing and beachside walks under the stars.';
    safety = 'Safe night weather. Watch for coastal tides if walking on beaches.';
  }

  return {
    summary,
    trend,
    riskLevel,
    recommendation: {
      travel,
      farming,
      outdoor,
      safety
    },
    mood,
    weatherType
  };
}

/**
 * Runs the weather analyst agent
 * @returns {Promise<object>} Saved analysis
 */
export async function runAnalystAgent() {
  const startTime = Date.now();
  console.log('[AnalystAgent] Starting analysis run...');

  try {
    // 1. Fetch latest raw weather data
    const latestRaw = await RawWeatherData.findOne().sort({ timestamp: -1 });
    if (!latestRaw) {
      throw new Error('No raw weather records found in database. Collector agent must run first.');
    }

    // 2. Fetch historical stats (last 24 hours)
    const past24hDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentRecords = await RawWeatherData.find({ timestamp: { $gte: past24hDate } });
    
    let stats = {
      avgTemp: latestRaw.temperature,
      minTemp: latestRaw.temperature,
      maxTemp: latestRaw.temperature,
      avgHumidity: latestRaw.humidity,
      totalRainfall: latestRaw.rainfall,
      recordCount: recentRecords.length
    };

    if (recentRecords.length > 0) {
      const temps = recentRecords.map(r => r.temperature);
      stats.minTemp = Math.min(...temps);
      stats.maxTemp = Math.max(...temps);
      stats.avgTemp = temps.reduce((a, b) => a + b, 0) / temps.length;
      stats.avgHumidity = recentRecords.map(r => r.humidity).reduce((a, b) => a + b, 0) / recentRecords.length;
      stats.totalRainfall = recentRecords.reduce((sum, r) => sum + (r.rainfall || 0), 0);
    }

    // 3. RAG: Retrieve matching context based on current conditions
    const query = `Mangalore ${latestRaw.weatherCondition} ${latestRaw.weatherDescription} weather storm warnings farming rules safety`;
    const ragContexts = await retrieveRelevantContext(query, 3);
    const formattedRagText = ragContexts.map((ctx, idx) => `[Context ${idx+1} from ${ctx.fileName}]: ${ctx.text}`).join('\n\n');

    let analysisResult;

    if (!hasKeys) {
      console.log('[AnalystAgent] Gemini API key missing. Running rule-based template logic.');
      analysisResult = runRuleBasedAnalyst(latestRaw, stats);
      analysisResult.ragContextUsed = ragContexts.map(c => `${c.fileName} (Score: ${c.score.toFixed(2)})`);
    } else {
      // 4. Gemini AI Call
      console.log('[AnalystAgent] Sending weather and RAG context to Gemini model...');

      const prompt = `
You are the Lead Weather Intelligence Analyst at WeatherMind AI.
Analyze the following weather details for Mangalore, Karnataka, India and generate a premium analysis JSON output.

CURRENT METRICS:
- Temperature: ${latestRaw.temperature}°C (Feels like: ${latestRaw.feelsLike}°C)
- Humidity: ${latestRaw.humidity}%
- Weather: ${latestRaw.weatherCondition} (${latestRaw.weatherDescription})
- Wind: ${latestRaw.windSpeed} km/h from ${latestRaw.windDirection}°
- Rain: ${latestRaw.rainfall} mm
- Clouds: ${latestRaw.cloudCoverage}%
- Pressure: ${latestRaw.pressure} hPa

HISTORICAL STATS (Last 24 Hours):
- Min Temperature: ${stats.minTemp.toFixed(1)}°C
- Max Temperature: ${stats.maxTemp.toFixed(1)}°C
- Avg Temperature: ${stats.avgTemp.toFixed(1)}°C
- Avg Humidity: ${stats.avgHumidity.toFixed(0)}%
- Total Rainfall: ${stats.totalRainfall.toFixed(1)} mm

RETRIEVED METEOROLOGICAL KNOWLEDGE (RAG CONTEXT):
${formattedRagText || "No context retrieved. Use default coastal India meteorology rules."}

INSTRUCTIONS:
1. Use the retrieved weather knowledge as factual context to generate accurate and tailored insights for Mangalore.
2. Provide actionable advice for local farming (coconut/arecanut/paddy), travel (beaches/Western Ghats), outdoor activity, and storm safety.
3. Classify risk level as 'Low', 'Medium', 'High', or 'Extreme'.
4. Define a "mood" matching the atmosphere (e.g., Cosy, Gloomy, Energetic, Peaceful, Alert, Stormy).
5. Choose the best visual "weatherType" matching one of: RAIN, SUNNY, CLOUDY, STORM, NIGHT, FOGGY. (Select NIGHT if clear/cloudy and current hour is night).

Generate exactly in this JSON format:
{
  "summary": "Detailed 2-3 sentence overview of current conditions",
  "trend": "Analysis of the recent temperature/humidity/rainfall changes",
  "riskLevel": "Low | Medium | High | Extreme",
  "recommendation": {
    "travel": "Travel advice for beaches/highways/hills based on conditions",
    "farming": "Farming suggestions for Mangalore crops",
    "outdoor": "Outdoor recommendations",
    "safety": "Important emergency/safety instructions based on RAG protocols"
  },
  "mood": "Atmospheric mood descriptor",
  "weatherType": "RAIN | SUNNY | CLOUDY | STORM | NIGHT | FOGGY"
}
`;

      const result = await executeWithFallback(async (model) => {
        return await model.generateContent(prompt);
      }, "gemini-flash-latest");

      const textResponse = result.response.text();
      analysisResult = JSON.parse(textResponse);
      analysisResult.ragContextUsed = ragContexts.map(c => `${c.fileName} (Score: ${c.score.toFixed(2)})`);
    }

    // Save summary record
    const savedSummary = await WeatherSummary.create(analysisResult);

    // Log Agent Success
    await AgentLog.create({
      agentName: 'AnalystAgent',
      status: 'SUCCESS',
      message: `Weather analysis completed. Risk: ${savedSummary.riskLevel}, Theme: ${savedSummary.weatherType}`,
      details: {
        latencyMs: Date.now() - startTime,
        summaryId: savedSummary._id,
        ragChunksCount: ragContexts.length
      }
    });

    console.log(`[AnalystAgent SUCCESS] Saved summary ID: ${savedSummary._id}`);
    return savedSummary;

  } catch (error) {
    console.error(`[AnalystAgent ERROR] ${error.message}`);
    
    // Log Agent Failure
    await AgentLog.create({
      agentName: 'AnalystAgent',
      status: 'FAILED',
      message: `Analysis execution failed: ${error.message}`,
      details: {
        latencyMs: Date.now() - startTime,
        errorStack: error.stack
      }
    });
    throw error;
  }
}
