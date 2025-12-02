import { motion } from "framer-motion";
import { ForecastData } from "@/lib/api";

interface ForecastCardProps {
  data: ForecastData;
}

export default function ForecastCard({ data }: ForecastCardProps) {
  // Get one forecast per day (approx every 24h) or just the next 5 intervals (3h steps)
  // The prompt asks for "5-Day / 3-Hour Forecast API" but display "Tomorrow temp" etc.
  // Let's show the next 5 relevant time slots for a "quick look"
  const forecastItems = data.list.slice(0, 5);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="glass-card p-6 w-full max-w-md mt-6 text-white"
    >
      <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
        <span>📅</span> Forecast (3h Intervals)
      </h3>
      <div className="flex justify-between gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {forecastItems.map((item, idx) => (
          <div
            key={idx}
            className="flex flex-col items-center p-2 rounded-lg bg-white/5 min-w-[70px]"
          >
            <span className="text-xs opacity-70">
              {new Date(item.dt * 1000).getHours()}:00
            </span>
            <img
              src={`https://openweathermap.org/img/wn/${item.weather[0].icon}.png`}
              alt={item.weather[0].main}
              className="w-10 h-10"
            />
            <span className="font-bold">{Math.round(item.main.temp)}°</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
