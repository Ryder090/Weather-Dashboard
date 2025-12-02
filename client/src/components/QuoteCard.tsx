import { motion } from "framer-motion";
import { Quote } from "lucide-react";

interface QuoteCardProps {
  quote: { q: string; a: string } | null;
}

export default function QuoteCard({ quote }: QuoteCardProps) {
  if (!quote) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.2 }}
      className="glass-card p-4 w-full max-w-md mb-6 text-center relative overflow-hidden"
    >
      <div className="absolute top-2 left-2 opacity-10">
        <Quote size={40} />
      </div>
      <p className="text-white/90 italic font-medium text-lg relative z-10">
        "{quote.q}"
      </p>
      <p className="text-white/60 text-sm mt-2 text-right relative z-10">
        — {quote.a}
      </p>
    </motion.div>
  );
}
