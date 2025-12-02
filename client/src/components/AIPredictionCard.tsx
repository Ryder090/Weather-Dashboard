import { motion } from "framer-motion";
import { Sparkles, TrendingUp, CloudRain, ThermometerSun } from "lucide-react";
import { AIPrediction } from "@/lib/api";

interface AIPredictionCardProps {
  prediction: AIPrediction | null;
  loading: boolean;
}

export default function AIPredictionCard({ prediction, loading }: AIPredictionCardProps) {
  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="glass-card p-6 w-full max-w-md mt-6 flex items-center justify-center min-h-[150px]"
      >
        <div className="flex flex-col items-center gap-3 text-white/80">
          <Sparkles className="w-8 h-8 animate-spin-slow text-yellow-300" />
          <p className="animate-pulse text-sm font-medium">Gemini is analyzing weather patterns...</p>
        </div>
      </motion.div>
    );
  }

  if (!prediction) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.4 }}
      className="glass-card p-6 w-full max-w-md mt-6 text-white border-t-4 border-t-purple-400 relative overflow-hidden"
    >
      {/* Decorational background glow */}
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-purple-500/30 blur-3xl rounded-full pointer-events-none" />

      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-5 h-5 text-purple-300" />
        <h3 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-200 to-white">
          AI Insight
        </h3>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center border-b border-white/10 pb-3">
          <div className="flex items-center gap-3">
            <ThermometerSun className="w-5 h-5 text-yellow-300" />
            <span className="text-sm opacity-80">Tomorrow</span>
          </div>
          <span className="text-2xl font-bold">{prediction.tomorrow_temp}°C</span>
        </div>

        <div className="flex justify-between items-center border-b border-white/10 pb-3">
          <div className="flex items-center gap-3">
            <CloudRain className="w-5 h-5 text-blue-300" />
            <span className="text-sm opacity-80">Rain Chance</span>
          </div>
          <span className="font-semibold">{prediction.rain_probability}</span>
        </div>

        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <TrendingUp className="w-5 h-5 text-green-300" />
            <span className="text-sm opacity-80">Trend</span>
          </div>
          <span className="font-semibold text-right text-sm max-w-[150px]">
            {prediction.trend}
          </span>
        </div>
        
        <div className="mt-4 pt-2 text-center">
          <p className="text-sm italic opacity-70">
            "{prediction.condition}"
          </p>
        </div>
      </div>
    </motion.div>
  );
}
