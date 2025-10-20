import { Search, Filter, Sparkles, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

interface GlobeControlsProps {
  onSearch?: (query: string) => void;
  onFilterToggle?: () => void;
  onSurpriseMe?: () => void;
}

export default function GlobeControls({
  onSearch,
  onFilterToggle,
  onSurpriseMe,
}: GlobeControlsProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch?.(searchQuery);
  };

  return (
    <div className="absolute top-6 left-6 right-6 z-10 flex items-center justify-between">
      {/* Left side - Search */}
      <div className="flex gap-3">
        <AnimatePresence>
          {showSearch ? (
            <motion.form
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 300 }}
              exit={{ opacity: 0, width: 0 }}
              onSubmit={handleSearch}
              className="flex items-center gap-2"
            >
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search location or stories..."
                  className="w-full pl-10 pr-4 py-2 bg-gray-900/80 backdrop-blur-md border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  autoFocus
                />
              </div>
              <button
                type="button"
                onClick={() => setShowSearch(false)}
                className="p-2 bg-gray-900/80 backdrop-blur-md border border-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.form>
          ) : (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={() => setShowSearch(true)}
              className="px-4 py-2 bg-gray-900/80 backdrop-blur-md border border-gray-700 rounded-lg text-white hover:bg-gray-800/80 transition-colors flex items-center gap-2"
            >
              <Search className="w-4 h-4" />
              Search
            </motion.button>
          )}
        </AnimatePresence>

        <button
          onClick={onFilterToggle}
          className="px-4 py-2 bg-gray-900/80 backdrop-blur-md border border-gray-700 rounded-lg text-white hover:bg-gray-800/80 transition-colors flex items-center gap-2"
        >
          <Filter className="w-4 h-4" />
          Filters
        </button>
      </div>

      {/* Right side - Surprise Me */}
      <button
        onClick={onSurpriseMe}
        className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg text-white hover:from-purple-700 hover:to-blue-700 transition-all flex items-center gap-2 shadow-lg"
      >
        <Sparkles className="w-4 h-4" />
        Surprise Me
      </button>
    </div>
  );
}
