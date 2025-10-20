import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Calendar, Heart, MessageCircle } from 'lucide-react';
import { formatRelativeTime } from '@atlas/shared';

interface Story {
  id: string;
  title: string;
  body: string;
  locationName: string;
  createdAt: Date;
  emotionTags: string[];
  author: {
    username: string;
    profile?: {
      avatar?: string;
      displayName?: string;
    };
  };
  reactions?: any[];
  comments?: any[];
}

interface StoryPreviewProps {
  story: Story | null;
  onClose: () => void;
  onReadMore: (storyId: string) => void;
}

export default function StoryPreview({ story, onClose, onReadMore }: StoryPreviewProps) {
  if (!story) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm z-40 flex items-center justify-center p-6"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: 'spring', damping: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-gray-900/95 backdrop-blur-md border border-gray-700 rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="sticky top-0 bg-gray-900/95 backdrop-blur-md border-b border-gray-700 p-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">{story.title}</h2>
              <div className="flex items-center gap-4 text-sm text-gray-400">
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {story.locationName}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {formatRelativeTime(new Date(story.createdAt))}
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-gray-400" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Author */}
            <div className="flex items-center gap-3 mb-4">
              {story.author.profile?.avatar ? (
                <img
                  src={story.author.profile.avatar}
                  alt={story.author.username}
                  className="w-10 h-10 rounded-full"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold">
                  {story.author.username[0].toUpperCase()}
                </div>
              )}
              <div>
                <p className="text-white font-medium">
                  {story.author.profile?.displayName || story.author.username}
                </p>
                <p className="text-gray-400 text-sm">@{story.author.username}</p>
              </div>
            </div>

            {/* Story body */}
            <p className="text-gray-300 leading-relaxed mb-4">
              {story.body.length > 300
                ? `${story.body.substring(0, 300)}...`
                : story.body}
            </p>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-6">
              {story.emotionTags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 bg-gray-800 text-gray-300 rounded-full text-sm"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Engagement stats */}
            <div className="flex items-center gap-6 text-gray-400 text-sm mb-6">
              <span className="flex items-center gap-2">
                <Heart className="w-4 h-4" />
                {story.reactions?.length || 0} reactions
              </span>
              <span className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4" />
                {story.comments?.length || 0} comments
              </span>
            </div>

            {/* Read More button */}
            <button
              onClick={() => onReadMore(story.id)}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
            >
              Read Full Story
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
