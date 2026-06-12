import RawWeatherData from '../models/RawWeatherData.js';
import WeatherSummary from '../models/WeatherSummary.js';
import AgentLog from '../models/AgentLog.js';

/**
 * Computes visual UX/UI specifications based on raw and summary weather conditions
 * @returns {Promise<object>} Experience metadata
 */
export async function runExperienceAgent() {
  const startTime = Date.now();
  console.log('[ExperienceAgent] Starting experience assessment...');

  try {
    const latestRaw = await RawWeatherData.findOne().sort({ timestamp: -1 });
    const latestSummary = await WeatherSummary.findOne().sort({ timestamp: -1 });

    if (!latestRaw) {
      throw new Error('No raw weather data found. Run Collector agent first.');
    }

    const weatherType = latestSummary?.weatherType || 'SUNNY';
    const mood = latestSummary?.mood || 'Peaceful';

    // Build theme specs
    let themeConfig = {
      theme: weatherType,
      mood: mood,
      gradients: {
        bgStart: '#0f172a', // Dark slate
        bgEnd: '#1e293b',
        accent: '#06b6d4'   // Cyan
      },
      particles: {
        count: 50,
        speed: 1.0,
        color: '#ffffff',
        type: 'circles'
      },
      animations: {
        windSpeed: 1.0,
        rainIntensity: 0,
        lightningFreq: 0,
        sunRotSpeed: 1.0
      },
      effects: {
        glassBlur: 'backdrop-blur-md',
        droplets: false,
        fogDensity: 0
      }
    };

    switch (weatherType) {
      case 'RAIN':
        themeConfig.gradients = {
          bgStart: '#111827', // Gray 900
          bgEnd: '#1f2937',   // Gray 800
          accent: '#38bdf8'   // Sky-400
        };
        themeConfig.particles = {
          count: 120,
          speed: 4.5,
          color: '#a5f3fc',
          type: 'lines' // Vertical rain streaks
        };
        themeConfig.animations.rainIntensity = 0.6;
        themeConfig.effects.droplets = true;
        break;

      case 'STORM':
        themeConfig.gradients = {
          bgStart: '#090514', // Very dark purple
          bgEnd: '#180f2b',
          accent: '#a855f7'   // Purple-500
        };
        themeConfig.particles = {
          count: 200,
          speed: 6.0,
          color: '#c084fc',
          type: 'lines'
        };
        themeConfig.animations.rainIntensity = 1.0;
        themeConfig.animations.lightningFreq = 0.8;
        themeConfig.animations.windSpeed = 2.5;
        themeConfig.effects.droplets = true;
        themeConfig.effects.glassBlur = 'backdrop-blur-lg';
        break;

      case 'SUNNY':
        themeConfig.gradients = {
          bgStart: '#075985', // Sky-800
          bgEnd: '#0369a1',   // Sky-700
          accent: '#fbbf24'   // Amber-400
        };
        themeConfig.particles = {
          count: 30,
          speed: 0.5,
          color: '#fde047',
          type: 'circles' // Floating dust/light particles
        };
        themeConfig.animations.sunRotSpeed = 1.5;
        break;

      case 'CLOUDY':
        themeConfig.gradients = {
          bgStart: '#1e293b', // Slate-800
          bgEnd: '#334155',   // Slate-700
          accent: '#94a3b8'   // Slate-400
        };
        themeConfig.particles = {
          count: 15,
          speed: 0.8,
          color: '#cbd5e1',
          type: 'clouds'
        };
        themeConfig.animations.windSpeed = 1.2;
        break;

      case 'FOGGY':
        themeConfig.gradients = {
          bgStart: '#334155', // Slate-700
          bgEnd: '#475569',   // Slate-600
          accent: '#cbd5e1'
        };
        themeConfig.particles = {
          count: 40,
          speed: 0.3,
          color: '#e2e8f0',
          type: 'fog'
        };
        themeConfig.effects.fogDensity = 0.85;
        themeConfig.effects.glassBlur = 'backdrop-blur-xl';
        break;

      case 'NIGHT':
        themeConfig.gradients = {
          bgStart: '#020617', // Slate 950
          bgEnd: '#0f172a',   // Slate 900
          accent: '#38bdf8'
        };
        themeConfig.particles = {
          count: 80,
          speed: 0.2,
          color: '#ffffff',
          type: 'stars' // Twinkling stars
        };
        break;
    }

    // Save success log
    await AgentLog.create({
      agentName: 'ExperienceAgent',
      status: 'SUCCESS',
      message: `Visual Theme set to: ${themeConfig.theme}, Particle rate: ${themeConfig.particles.count}`,
      details: {
        latencyMs: Date.now() - startTime,
        theme: themeConfig.theme,
        mood: themeConfig.mood
      }
    });

    console.log(`[ExperienceAgent SUCCESS] Assessment completed for theme: ${themeConfig.theme}`);
    return themeConfig;

  } catch (error) {
    console.error(`[ExperienceAgent ERROR] ${error.message}`);
    
    // Save failure log
    await AgentLog.create({
      agentName: 'ExperienceAgent',
      status: 'FAILED',
      message: `Assessment failed: ${error.message}`,
      details: {
        latencyMs: Date.now() - startTime,
        errorStack: error.stack
      }
    });
    throw error;
  }
}
