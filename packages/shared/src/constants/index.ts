import { EmotionTag, ExperienceTag, ReactionType } from '../types';

// Emotion tags with metadata
export const EMOTION_TAGS: Record<EmotionTag, { label: string; color: string; emoji: string }> = {
  joy: { label: 'Joy', color: '#fbbf24', emoji: '😊' },
  sadness: { label: 'Sadness', color: '#60a5fa', emoji: '😢' },
  hope: { label: 'Hope', color: '#34d399', emoji: '🌅' },
  fear: { label: 'Fear', color: '#f87171', emoji: '😰' },
  anger: { label: 'Anger', color: '#ef4444', emoji: '😠' },
  wonder: { label: 'Wonder', color: '#a78bfa', emoji: '✨' },
  peace: { label: 'Peace', color: '#6ee7b7', emoji: '🕊️' },
  grief: { label: 'Grief', color: '#94a3b8', emoji: '💔' },
  pride: { label: 'Pride', color: '#f59e0b', emoji: '🏆' },
  gratitude: { label: 'Gratitude', color: '#fb923c', emoji: '🙏' },
  confusion: { label: 'Confusion', color: '#cbd5e1', emoji: '🤔' },
  nostalgia: { label: 'Nostalgia', color: '#c084fc', emoji: '🌙' },
};

// Experience tags
export const EXPERIENCE_TAGS: Record<ExperienceTag, { label: string }> = {
  daily_life: { label: 'Daily Life' },
  celebration: { label: 'Celebration' },
  struggle: { label: 'Struggle' },
  tradition: { label: 'Tradition' },
  change: { label: 'Change' },
  loss: { label: 'Loss' },
  growth: { label: 'Growth' },
  discovery: { label: 'Discovery' },
  connection: { label: 'Connection' },
  memory: { label: 'Memory' },
};

// Reaction types
export const REACTIONS: Record<ReactionType, { label: string; emoji: string; description: string }> = {
  heart: { label: 'Heart', emoji: '❤️', description: 'Love, support, shared feeling' },
  globe: { label: 'Globe', emoji: '🌍', description: 'Solidarity, I see you' },
  dove: { label: 'Dove', emoji: '🕊️', description: 'Peace, hope, healing' },
  thinking_face: { label: 'Thinking', emoji: '🤔', description: 'Made me reflect' },
  eye: { label: 'Witness', emoji: '👁️', description: 'Bearing witness' },
};

// Story constraints
export const STORY_CONSTRAINTS = {
  TITLE_MIN: 5,
  TITLE_MAX: 100,
  BODY_MIN: 50,
  BODY_MAX: 2000,
  COMMENT_MIN: 50,
  COMMENT_MAX: 500,
  BIO_MAX: 300,
  MAX_EMOTION_TAGS: 3,
  MAX_EXPERIENCE_TAGS: 3,
  MAX_MEDIA_FILES: 4,
  MAX_FILE_SIZE: 25 * 1024 * 1024, // 25MB
};

// API Configuration
export const API_CONFIG = {
  VERSION: 'v1',
  RATE_LIMIT_WINDOW_MS: 15 * 60 * 1000, // 15 minutes
  RATE_LIMIT_MAX_REQUESTS: 100,
};

// Default pagination
export const DEFAULT_PAGINATION = {
  PAGE: 1,
  LIMIT: 20,
  MAX_LIMIT: 100,
};
