import axios from 'axios';
import RawWeatherData from '../models/RawWeatherData.js';
import AgentLog from '../models/AgentLog.js';
import dotenv from 'dotenv';

dotenv.config();

const LAT = process.env.MANGALORE_LAT || 12.9141;
const LON = process.env.MANGALORE_LON || 74.8560;
const API_KEY = process.env.OPENWEATHER_API_KEY;

// Mock weather states generator for June (monsoon season in Mangalore)
function getMockMonsoonWeather() {
  const isNight = new Date().getHours() < 6 || new Date().getHours() > 18;
  const conditions = ['Rain', 'Clouds', 'Thunderstorm'];
  const condition = conditions[Math.floor(Math.random() * conditions.length)];
  
  const temp = Math.round((24 + Math.random() * 4) * 10) / 10;
  const feelsLike = Math.round((temp + (3 + Math.random() * 2)) * 10) / 10;
  
  let rainfall = 0;
  let weatherDesc = '';
  if (condition === 'Rain') {
    rainfall = Math.round((2 + Math.random() * 12) * 10) / 10;
    weatherDesc = 'moderate rain';
  } else if (condition === 'Thunderstorm') {
    rainfall = Math.round((10 + Math.random() * 25) * 10) / 10;
    weatherDesc = 'thunderstorm with heavy rain';
  } else {
    weatherDesc = 'broken clouds';
  }

  const sunrise = new Date();
  sunrise.setHours(6, 4, 0);
  const sunset = new Date();
  sunset.setHours(18, 48, 0);

  return {
    temperature: temp,
    feelsLike: feelsLike,
    humidity: Math.round(85 + Math.random() * 15),
    windSpeed: Math.round((15 + Math.random() * 25) * 10) / 10,
    windDirection: Math.round(230 + Math.random() * 40), // South-West winds
    pressure: Math.round(1002 + Math.random() * 6),
    visibility: Math.round(2000 + Math.random() * 6000),
    uvIndex: isNight ? 0 : Math.round(1 + Math.random() * 3),
    cloudCoverage: Math.round(70 + Math.random() * 30),
    rainfall: rainfall,
    weatherCondition: condition,
    weatherDescription: weatherDesc,
    sunrise,
    sunset,
    timestamp: new Date()
  };
}

/**
 * Validates weather fields
 * @param {object} data 
 * @returns {boolean}
 */
function validateWeatherData(data) {
  if (typeof data.temperature !== 'number' || isNaN(data.temperature)) return false;
  if (typeof data.humidity !== 'number' || data.humidity < 0 || data.humidity > 100) return false;
  if (!data.weatherCondition || typeof data.weatherCondition !== 'string') return false;
  return true;
}

/**
 * Runs the collector agent
 * @param {number} retries Leftover retry count
 * @returns {Promise<object>} Saved document
 */
export async function runCollectorAgent(retries = 3) {
  const startTime = Date.now();
  console.log(`[CollectorAgent] Starting run. Retries left: ${retries}`);
  
  try {
    let rawData;

    if (!API_KEY || API_KEY === 'your_openweather_api_key_here') {
      console.log('[CollectorAgent] API key not found. Activating simulated weather engine.');
      rawData = getMockMonsoonWeather();
    } else {
      // Fetch current weather and weather variables
      // OpenWeatherMap API call (Current Weather Data API: units=metric)
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${LAT}&lon=${LON}&appid=${API_KEY}&units=metric`;
      const response = await axios.get(url);
      
      const owData = response.data;
      
      // Fetch UV index or other fields if desired, or mock UV/Rainfall based on response
      const rainfall = owData.rain ? (owData.rain['1h'] || owData.rain['3h'] || 0) : 0;
      
      // OpenWeather map returns Unix timestamps
      const sunriseDate = owData.sys?.sunrise ? new Date(owData.sys.sunrise * 1000) : new Date();
      const sunsetDate = owData.sys?.sunset ? new Date(owData.sys.sunset * 1000) : new Date();

      rawData = {
        temperature: owData.main.temp,
        feelsLike: owData.main.feels_like,
        humidity: owData.main.humidity,
        windSpeed: owData.wind.speed * 3.6, // Convert to km/h
        windDirection: owData.wind.deg || 0,
        pressure: owData.main.pressure,
        visibility: owData.visibility || 10000,
        uvIndex: owData.main.temp > 30 ? 6 : 2, // Mocked UV from temp
        cloudCoverage: owData.clouds.all,
        rainfall: rainfall,
        weatherCondition: owData.weather[0].main,
        weatherDescription: owData.weather[0].description,
        sunrise: sunriseDate,
        sunset: sunsetDate,
        timestamp: new Date()
      };
    }

    // Validate
    if (!validateWeatherData(rawData)) {
      throw new Error('Fetched weather data failed validation check.');
    }

    // Save to Mongo
    const savedData = await RawWeatherData.create(rawData);
    
    // Log Agent Success
    await AgentLog.create({
      agentName: 'CollectorAgent',
      status: 'SUCCESS',
      message: `Weather data successfully stored. Temperature: ${savedData.temperature}°C, Cond: ${savedData.weatherCondition}`,
      details: {
        latencyMs: Date.now() - startTime,
        dataId: savedData._id,
        isSimulated: !API_KEY
      }
    });

    console.log(`[CollectorAgent SUCCESS] Saved entry ID: ${savedData._id}`);
    return savedData;

  } catch (error) {
    console.error(`[CollectorAgent ERROR] ${error.message}`);
    
    if (retries > 0) {
      console.log('[CollectorAgent] Scheduling retry in 5 seconds...');
      await new Promise(resolve => setTimeout(resolve, 5000));
      return runCollectorAgent(retries - 1);
    } else {
      // Log Agent Failure
      await AgentLog.create({
        agentName: 'CollectorAgent',
        status: 'FAILED',
        message: `Execution failed after retries: ${error.message}`,
        details: {
          latencyMs: Date.now() - startTime,
          errorStack: error.stack
        }
      });
      throw error;
    }
  }
}
