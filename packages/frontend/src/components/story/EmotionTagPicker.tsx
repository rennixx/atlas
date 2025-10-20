import { EMOTION_TAGS } from '@atlas/shared';

interface EmotionTagPickerProps {
  selectedTags: string[];
  onTagToggle: (tag: string) => void;
  maxTags?: number;
}

export default function EmotionTagPicker({
  selectedTags,
  onTagToggle,
  maxTags = 3,
}: EmotionTagPickerProps) {
  const canSelectMore = selectedTags.length < maxTags;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-300">
          Emotion Tags <span className="text-red-400">*</span>
        </label>
        <span className="text-sm text-gray-500">
          {selectedTags.length}/{maxTags} selected
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
        {Object.entries(EMOTION_TAGS).map(([key, value]) => {
          const isSelected = selectedTags.includes(key);
          const canSelect = canSelectMore || isSelected;

          return (
            <button
              key={key}
              type="button"
              onClick={() => canSelect && onTagToggle(key)}
              disabled={!canSelect}
              className={`p-3 rounded-lg text-sm font-medium transition-all ${
                isSelected
                  ? 'ring-2 ring-offset-2 ring-offset-gray-900 shadow-lg transform scale-105'
                  : canSelect
                  ? 'hover:bg-gray-700/50'
                  : 'opacity-40 cursor-not-allowed'
              } ${isSelected ? '' : 'bg-gray-800 text-gray-300'}`}
              style={
                isSelected
                  ? {
                      backgroundColor: value.color,
                      color: '#fff',
                      ringColor: value.color,
                    }
                  : undefined
              }
            >
              <div className="flex flex-col items-center gap-1">
                <span className="text-2xl">{value.emoji}</span>
                <span className="text-xs">{value.label}</span>
              </div>
            </button>
          );
        })}
      </div>

      <p className="text-xs text-gray-500">
        Select 1-{maxTags} emotions that describe your story
      </p>
    </div>
  );
}
