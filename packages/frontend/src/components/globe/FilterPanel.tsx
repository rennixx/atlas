import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { EMOTION_TAGS, EXPERIENCE_TAGS } from '@atlas/shared';

interface FilterPanelProps {
  isOpen: boolean;
  onClose: () => void;
  filters: {
    emotionTags: string[];
    experienceTags: string[];
    hasMedia: boolean | null;
  };
  onFilterChange: (filters: any) => void;
}

export default function FilterPanel({
  isOpen,
  onClose,
  filters,
  onFilterChange,
}: FilterPanelProps) {
  const toggleEmotionTag = (tag: string) => {
    const newTags = filters.emotionTags.includes(tag)
      ? filters.emotionTags.filter((t) => t !== tag)
      : [...filters.emotionTags, tag];
    onFilterChange({ ...filters, emotionTags: newTags });
  };

  const toggleExperienceTag = (tag: string) => {
    const newTags = filters.experienceTags.includes(tag)
      ? filters.experienceTags.filter((t) => t !== tag)
      : [...filters.experienceTags, tag];
    onFilterChange({ ...filters, experienceTags: newTags });
  };

  const clearFilters = () => {
    onFilterChange({
      emotionTags: [],
      experienceTags: [],
      hasMedia: null,
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm z-20"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ type: 'spring', damping: 20 }}
            className="absolute top-0 left-0 bottom-0 w-80 bg-gray-900/95 backdrop-blur-md border-r border-gray-700 z-30 overflow-y-auto"
          >
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Filters</h2>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              {/* Emotion Tags */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-400 uppercase mb-3">
                  Emotions
                </h3>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(EMOTION_TAGS).map(([key, value]) => {
                    const isSelected = filters.emotionTags.includes(key);
                    return (
                      <button
                        key={key}
                        onClick={() => toggleEmotionTag(key)}
                        className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                          isSelected
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                        }`}
                        style={{
                          ...(isSelected && {
                            backgroundColor: value.color,
                            color: '#fff',
                          }),
                        }}
                      >
                        {value.emoji} {value.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Experience Tags */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-400 uppercase mb-3">
                  Experience Type
                </h3>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(EXPERIENCE_TAGS).map(([key, value]) => {
                    const isSelected = filters.experienceTags.includes(key);
                    return (
                      <button
                        key={key}
                        onClick={() => toggleExperienceTag(key)}
                        className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                          isSelected
                            ? 'bg-purple-600 text-white'
                            : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                        }`}
                      >
                        {value.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Media Filter */}
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-400 uppercase mb-3">
                  Media
                </h3>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.hasMedia === true}
                      onChange={() =>
                        onFilterChange({
                          ...filters,
                          hasMedia: filters.hasMedia === true ? null : true,
                        })
                      }
                      className="w-4 h-4 rounded border-gray-600 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-gray-300">With images/videos</span>
                  </label>
                </div>
              </div>

              {/* Clear button */}
              <button
                onClick={clearFilters}
                className="w-full py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors"
              >
                Clear All Filters
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
