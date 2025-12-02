import { useState } from "react";
import { Search } from "lucide-react";
import { motion } from "framer-motion";

interface SearchBarProps {
  onSearch: (city: string) => void;
}

export default function SearchBar({ onSearch }: SearchBarProps) {
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query);
      setQuery("");
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      onSubmit={handleSubmit}
      className="w-full max-w-md relative flex items-center"
    >
      <input
        type="text"
        placeholder="Search city..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full py-3 px-5 pl-12 rounded-full glass-input text-white placeholder:text-white/70 focus:ring-2 focus:ring-white/40 transition-all shadow-lg"
        data-testid="input-search"
      />
      <Search className="absolute left-4 text-white/70 w-5 h-5" />
      <button
        type="submit"
        className="absolute right-2 bg-white/20 hover:bg-white/30 text-white p-1.5 rounded-full transition-colors"
        data-testid="button-search"
      >
        Go
      </button>
    </motion.form>
  );
}
