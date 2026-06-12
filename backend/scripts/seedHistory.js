import RawWeatherData from '../models/RawWeatherData.js';

/**
 * Seeds historical weather database with 30 days of hourly records for Mangalore
 * covering May pre-monsoon transition into June active monsoon.
 */
export async function seedHistoricalWeather() {
  const count = await RawWeatherData.countDocuments({});
  if (count >= 50) {
    console.log(`[Historical Seeder] Already have ${count} raw weather records. Skipping seed.`);
    return;
  }

  console.log('[Historical Seeder] Seeding 30 days of hourly weather history for Mangalore...');
  const records = [];
  const now = new Date();
  const MS_PER_HOUR = 60 * 60 * 1000;

  for (let i = 720; i >= 0; i--) { // 30 days * 24 hours
    const recordTime = new Date(now.getTime() - i * MS_PER_HOUR);
    const hour = recordTime.getHours();
    const isNight = hour < 6 || hour > 18;
    const isJune = recordTime.getMonth() === 5; // 0-indexed: May is 4, June is 5

    // Base temperature model with diurnal variation
    // May is hotter (avg 31C), June is cooler due to monsoon (avg 26C)
    const baseTemp = isJune ? 26 : 31;
    const diurnalVar = -Math.cos((hour - 14) * (Math.PI / 12)) * (isJune ? 2 : 4);
    const randomVar = Math.random() * 2 - 1;
    const temperature = Math.round((baseTemp + diurnalVar + randomVar) * 10) / 10;
    
    const feelsLike = Math.round((temperature + (isJune ? 3.5 : 5.5) + (Math.random() * 1)) * 10) / 10;

    // Humidity: higher at night, higher in June
    const baseHumidity = isJune ? 88 : 74;
    const diurnalHum = Math.cos((hour - 14) * (Math.PI / 12)) * (isJune ? 6 : 12);
    const humidity = Math.min(100, Math.round(baseHumidity + diurnalHum + Math.random() * 4));

    // Pressure: standard coastal semi-diurnal tides
    const pressure = Math.round(1008 + Math.cos(hour * (Math.PI / 6)) * 1.5 + (isJune ? -4 : 0));

    // Rainfall and Wind logic
    let weatherCondition = 'Clouds';
    let weatherDescription = 'broken clouds';
    let rainfall = 0;
    let cloudCoverage = Math.round(50 + Math.random() * 50);
    let windSpeed = Math.round((8 + Math.random() * 12) * 10) / 10;
    let windDirection = Math.round(240 + Math.random() * 30); // Southwest winds

    if (isJune) {
      // Monsoon Active (Frequent rain bands)
      const rainProbability = Math.random();
      if (rainProbability > 0.6) {
        weatherCondition = 'Rain';
        weatherDescription = 'moderate rain';
        rainfall = Math.round((1 + Math.random() * 8) * 10) / 10;
        windSpeed = Math.round((20 + Math.random() * 20) * 10) / 10;
      } else if (rainProbability > 0.9) {
        weatherCondition = 'Thunderstorm';
        weatherDescription = 'thunderstorm with heavy rain';
        rainfall = Math.round((12 + Math.random() * 20) * 10) / 10;
        windSpeed = Math.round((35 + Math.random() * 25) * 10) / 10;
        cloudCoverage = 100;
      }
    } else {
      // May (Mostly hot, occasional convective showers)
      const rainProbability = Math.random();
      if (rainProbability > 0.92) {
        weatherCondition = 'Rain';
        weatherDescription = 'light rain';
        rainfall = Math.round((0.5 + Math.random() * 2) * 10) / 10;
      }
      if (isNight && Math.random() > 0.8) {
        weatherCondition = 'Clear';
        weatherDescription = 'clear sky';
        cloudCoverage = Math.round(Math.random() * 15);
      }
    }

    const sunrise = new Date(recordTime);
    sunrise.setHours(6, 4, 0);
    const sunset = new Date(recordTime);
    sunset.setHours(18, 48, 0);

    records.push({
      temperature,
      feelsLike,
      humidity,
      windSpeed,
      windDirection,
      pressure,
      visibility: weatherCondition === 'Rain' || weatherCondition === 'Thunderstorm' ? 3000 : 10000,
      uvIndex: isNight ? 0 : (isJune ? 4 : 9),
      cloudCoverage,
      rainfall,
      weatherCondition,
      weatherDescription,
      sunrise,
      sunset,
      timestamp: recordTime
    });
  }

  // Insert to DB
  await RawWeatherData.insertMany(records);
  console.log(`[Historical Seeder] Successfully inserted ${records.length} hourly weather reports.`);
}
