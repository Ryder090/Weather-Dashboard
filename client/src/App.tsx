import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SearchBar from "@/components/SearchBar";
import WeatherCard from "@/components/WeatherCard";
import QuoteCard from "@/components/QuoteCard";
import ForecastCard from "@/components/ForecastCard";
import AIPredictionCard from "@/components/AIPredictionCard";
import {
  fetchWeather,
  fetchForecast,
  fetchWeatherByCoords,
  fetchForecastByCoords,
  fetchQuote,
  fetchGeminiPrediction,
  WeatherData,
  ForecastData,
  AIPrediction,
} from "@/lib/api";
import { Toaster } from "@/components/ui/toaster";
import { useToast } from "@/hooks/use-toast";

// Define themes outside component to ensure Tailwind scans them
const WEATHER_THEMES: Record<string, string> = {
  clear: "from-yellow-400 to-orange-500",
  clouds: "from-gray-400 to-blue-500",
  rain: "from-blue-700 to-gray-900",
  drizzle: "from-blue-700 to-gray-900",
  thunderstorm: "from-purple-900 to-gray-900",
  snow: "from-blue-100 to-blue-300",
  mist: "from-gray-300 to-gray-500",
  fog: "from-gray-300 to-gray-500",
  haze: "from-gray-300 to-gray-500",
  default: "from-blue-400 to-blue-600",
};

export default function App() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<ForecastData | null>(null);
  const [prediction, setPrediction] = useState<AIPrediction | null>(null);
  const [quote, setQuote] = useState<{ q: string; a: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [bgGradient, setBgGradient] = useState(WEATHER_THEMES.default);
  const { toast } = useToast();

  // Initial Load
  useEffect(() => {
    const init = async () => {
      // 1. Get Quote
      const q = await fetchQuote();
      setQuote(q);

      // 2. Get Location & Weather
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            await handleSearchByCoords(
              position.coords.latitude,
              position.coords.longitude
            );
          },
          (error) => {
            console.error(error);
            toast({
              title: "Location denied",
              description: "Defaulting to London",
              variant: "destructive",
            });
            handleSearch("London");
          }
        );
      } else {
        handleSearch("London");
      }
    };
    init();
  }, []);

  // Update Background based on weather
  useEffect(() => {
    if (!weather) return;
    
    const main = weather.weather[0].main.toLowerCase();
    console.log("Weather Condition:", main); // Debug log
    
    let theme = WEATHER_THEMES.default;
    
    // Check for exact matches or partial matches
    if (WEATHER_THEMES[main]) {
      theme = WEATHER_THEMES[main];
    } else {
      // Fallback checks
      if (main.includes("cloud")) theme = WEATHER_THEMES.clouds;
      else if (main.includes("rain")) theme = WEATHER_THEMES.rain;
      else if (main.includes("clear")) theme = WEATHER_THEMES.clear;
      else if (main.includes("snow")) theme = WEATHER_THEMES.snow;
    }

    setBgGradient(theme);
  }, [weather]);

  const handleSearch = async (city: string) => {
    setLoading(true);
    setAiLoading(true);
    setPrediction(null); // Reset previous prediction
    try {
      const wData = await fetchWeather(city);
      const fData = await fetchForecast(city);
      setWeather(wData);
      setForecast(fData);
      setLoading(false);

      // Call Gemini
      try {
        const aiData = await fetchGeminiPrediction(wData, fData);
        setPrediction(aiData);
      } catch (aiError) {
        console.error("AI Prediction failed independently:", aiError);
        // Still show weather even if AI fails
      }
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "Could not find city or API error.",
        variant: "destructive",
      });
      setLoading(false);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSearchByCoords = async (lat: number, lon: number) => {
    setLoading(true);
    setAiLoading(true);
    try {
      const wData = await fetchWeatherByCoords(lat, lon);
      const fData = await fetchForecastByCoords(lat, lon);
      setWeather(wData);
      setForecast(fData);
      setLoading(false);

      try {
        const aiData = await fetchGeminiPrediction(wData, fData);
        setPrediction(aiData);
      } catch (aiError) {
        console.error("AI Prediction failed independently:", aiError);
      }
    } catch (error) {
      console.error(error);
      setLoading(false);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen w-full flex flex-col items-center justify-center p-4 md:p-8 transition-all duration-1000 bg-gradient-to-br ${bgGradient}`}
    >
      <Toaster />
      
      <div className="w-full max-w-md flex flex-col items-center gap-6 z-10">
        <QuoteCard quote={quote} />
        
        <SearchBar onSearch={handleSearch} />

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-white text-xl font-light mt-10"
            >
              Loading weather data...
            </motion.div>
          ) : (
            weather && (
              <>
                <WeatherCard data={weather} />
                {forecast && <ForecastCard data={forecast} />}
                <AIPredictionCard prediction={prediction} loading={aiLoading} />
              </>
            )
          )}
        </AnimatePresence>
      </div>

      {/* Background Elements for Depth */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-white/10 rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-black/10 rounded-full blur-3xl opacity-50" />
      </div>
    </div>
  );
}
