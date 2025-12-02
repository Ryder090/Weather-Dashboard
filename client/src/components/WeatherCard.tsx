import { motion } from "framer-motion";
import { Cloud, Droplets, Wind, Thermometer, Eye, Gauge } from "lucide-react";
import { WeatherData } from "@/lib/api";

interface WeatherCardProps {
  data: WeatherData;
}

export default function WeatherCard({ data }: WeatherCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="glass-card p-6 w-full max-w-md text-white"
    >
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-bold tracking-tight" data-testid="text-city">
            {data.name}, {data.sys.country}
          </h2>
          <p className="text-lg opacity-90 capitalize">{data.weather[0].description}</p>
        </div>
        <img
          src={`https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`}
          alt={data.weather[0].description}
          className="w-20 h-20 -mt-4 -mr-4 filter drop-shadow-lg"
        />
      </div>

      <div className="flex items-center mt-4 mb-6">
        <span className="text-7xl font-thin tracking-tighter">
          {Math.round(data.main.temp)}°
        </span>
        <div className="ml-4 flex flex-col text-sm opacity-80">
          <span>Max: {Math.round(data.main.temp_max)}°</span>
          <span>Min: {Math.round(data.main.temp_min)}°</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-6">
        <div className="flex items-center gap-3 bg-white/10 p-3 rounded-xl">
          <Thermometer className="w-5 h-5 opacity-70" />
          <div>
            <p className="text-xs opacity-60">Feels Like</p>
            <p className="font-semibold">{Math.round(data.main.feels_like)}°</p>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-white/10 p-3 rounded-xl">
          <Droplets className="w-5 h-5 opacity-70" />
          <div>
            <p className="text-xs opacity-60">Humidity</p>
            <p className="font-semibold">{data.main.humidity}%</p>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-white/10 p-3 rounded-xl">
          <Wind className="w-5 h-5 opacity-70" />
          <div>
            <p className="text-xs opacity-60">Wind</p>
            <p className="font-semibold">{data.wind.speed} m/s</p>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-white/10 p-3 rounded-xl">
          <Gauge className="w-5 h-5 opacity-70" />
          <div>
            <p className="text-xs opacity-60">Pressure</p>
            <p className="font-semibold">{data.main.pressure} hPa</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
