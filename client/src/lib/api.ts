import axios from "axios";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { CONFIG } from "./config";

// Use the new model name. older 'gemini-pro' might be deprecated or 404ing on some endpoints.
const genAI = new GoogleGenerativeAI(CONFIG.GEMINI_API_KEY);

export interface WeatherData {
  name: string;
  sys: { country: string };
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
    pressure: number;
    temp_min: number;
    temp_max: number;
  };
  weather: { main: string; description: string; icon: string }[];
  wind: { speed: number };
  clouds: { all: number };
  visibility: number;
}

export interface ForecastData {
  list: {
    dt: number;
    main: { temp: number };
    weather: { main: string; description: string; icon: string }[];
    dt_txt: string;
    pop: number; // Probability of precipitation
  }[];
}

export interface AIPrediction {
  tomorrow_temp: number;
  condition: string;
  rain_probability: string;
  trend: string;
}

export const fetchWeather = async (city: string): Promise<WeatherData> => {
  const response = await axios.get(`${CONFIG.OPENWEATHER_BASE_URL}/weather`, {
    params: {
      q: city,
      appid: CONFIG.OPENWEATHER_API_KEY,
      units: "metric",
    },
  });
  return response.data;
};

export const fetchForecast = async (city: string): Promise<ForecastData> => {
  const response = await axios.get(`${CONFIG.OPENWEATHER_BASE_URL}/forecast`, {
    params: {
      q: city,
      appid: CONFIG.OPENWEATHER_API_KEY,
      units: "metric",
    },
  });
  return response.data;
};

export const fetchWeatherByCoords = async (lat: number, lon: number): Promise<WeatherData> => {
  const response = await axios.get(`${CONFIG.OPENWEATHER_BASE_URL}/weather`, {
    params: {
      lat,
      lon,
      appid: CONFIG.OPENWEATHER_API_KEY,
      units: "metric",
    },
  });
  return response.data;
};

export const fetchForecastByCoords = async (lat: number, lon: number): Promise<ForecastData> => {
  const response = await axios.get(`${CONFIG.OPENWEATHER_BASE_URL}/forecast`, {
    params: {
      lat,
      lon,
      appid: CONFIG.OPENWEATHER_API_KEY,
      units: "metric",
    },
  });
  return response.data;
};

export const fetchQuote = async () => {
  try {
    const response = await axios.get("https://api.quotable.io/random");
    return { q: response.data.content, a: response.data.author };
  } catch (error) {
    console.log("Quote API failed, using fallback");
    const quotes = [
      { q: "The best way to predict the future is to create it.", a: "Peter Drucker" },
      { q: "Keep your face always toward the sunshine—and shadows will fall behind you.", a: "Walt Whitman" },
      { q: "Nature is not a place to visit. It is home.", a: "Gary Snyder" },
    ];
    return quotes[Math.floor(Math.random() * quotes.length)];
  }
};

export const fetchGeminiPrediction = async (
  current: WeatherData,
  forecast: ForecastData
): Promise<AIPrediction> => {
  // Use gemini-pro as it is often the most reliably enabled model on free keys
  const model = genAI.getGenerativeModel({ model: "gemini-pro" });

  const prompt = `
    Act as a Weather Analyst AI. Analyze this data and predict tomorrow's weather.

    Current: Temp ${current.main.temp}°C, Humidity ${current.main.humidity}%, Pressure ${current.main.pressure}hPa, Wind ${current.wind.speed}m/s.
    Forecast next 3h: Temp ${forecast.list[0].main.temp}°C, Weather ${forecast.list[0].weather[0].main}.
    Forecast next 6h: Temp ${forecast.list[1].main.temp}°C.

    Return ONLY valid JSON (no markdown, no explanation):
    {
      "tomorrow_temp": number (prediction),
      "condition": string (brief summary like "Sunny with breeze"),
      "rain_probability": string (e.g. "Low (10%)"),
      "trend": string (e.g. "Cooling down", "Warming up", "Stable")
    }
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Clean up markdown if present
    const jsonString = text.replace(/```json/g, "").replace(/```/g, "").trim();
    
    try {
      return JSON.parse(jsonString);
    } catch (parseError) {
      console.error("Failed to parse Gemini response:", text);
      throw new Error("Invalid JSON from AI");
    }
  } catch (error) {
    console.error("Gemini API Error:", error);
    
    // SMART FALLBACK: Calculate data from forecast if AI fails
    // Find forecast roughly 24 hours from now (8 * 3h = 24h)
    const tomorrowIndex = 8;
    const tomorrowForecast = forecast.list[tomorrowIndex] || forecast.list[forecast.list.length - 1];
    const tomorrowTemp = Math.round(tomorrowForecast.main.temp);
    
    // Calculate Trend
    const diff = tomorrowTemp - current.main.temp;
    let trend = "Stable";
    if (diff > 2) trend = "Warming up significantly";
    else if (diff > 0.5) trend = "Slightly warmer";
    else if (diff < -2) trend = "Cooling down significantly";
    else if (diff < -0.5) trend = "Slightly cooler";

    // Calculate Rain Prob (pop is 0-1 float)
    const rainProb = Math.round((tomorrowForecast.pop || 0) * 100);
    const rainText = rainProb > 0 ? `${rainProb}% chance` : "No rain expected";

    return {
      tomorrow_temp: tomorrowTemp,
      condition: tomorrowForecast.weather[0].description,
      rain_probability: rainText,
      trend: trend,
    };
  }
};
