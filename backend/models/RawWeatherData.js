import mongoose from 'mongoose';

const rawWeatherDataSchema = new mongoose.Schema({
  temperature: { type: Number, required: true },
  feelsLike: { type: Number, required: true },
  humidity: { type: Number, required: true },
  windSpeed: { type: Number, required: true },
  windDirection: { type: Number, required: true },
  pressure: { type: Number, required: true },
  visibility: { type: Number, required: true },
  uvIndex: { type: Number, default: 0 },
  cloudCoverage: { type: Number, required: true },
  rainfall: { type: Number, default: 0 },
  weatherCondition: { type: String, required: true },
  weatherDescription: { type: String, required: true },
  sunrise: { type: Date },
  sunset: { type: Date },
  timestamp: { type: Date, default: Date.now, index: true }
});

const RawWeatherData = mongoose.model('RawWeatherData', rawWeatherDataSchema, 'weather_raw_data');
export default RawWeatherData;
