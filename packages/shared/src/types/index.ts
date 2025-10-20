// User types
export interface User {
  id: string;
  email: string;
  username: string;
  createdAt: Date;
  profile?: Profile;
}

export interface Profile {
  id: string;
  userId: string;
  displayName?: string;
  realName?: string;
  avatar?: string;
  bio?: string;
  languagesSpoken: string[];
  identityMode: 'anonymous' | 'pseudonymous' | 'named';
  profileVisibility: 'public' | 'followers' | 'private';
  location?: string;
  karmaScore: number;
  storytellerLevel: 'new_voice' | 'regular_voice' | 'trusted_voice' | 'elder_voice';
}

// Story types
export interface Story {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  authorId: string;
  author?: User;
  title: string;
  body: string;
  language: string;
  latitude: number;
  longitude: number;
  locationName: string;
  locationPrecision: 'exact' | 'neighborhood' | 'city' | 'region';
  storyDate: Date;
  isMemory: boolean;
  primaryMedia?: string;
  emotionTags: EmotionTag[];
  experienceTags: ExperienceTag[];
  culturalTags: string[];
  visibility: 'public' | 'local_community' | 'story_chain' | 'unlisted';
  reactions?: Reaction[];
  comments?: Comment[];
  viewCount: number;
  parentStoryId?: string;
  moderationStatus: 'pending' | 'approved' | 'flagged' | 'removed';
  contentWarning: boolean;
}

export interface MediaFile {
  id: string;
  storyId: string;
  url: string;
  type: 'image' | 'video' | 'audio';
  filename: string;
  fileSize: number;
  altText?: string;
}

// Engagement types
export interface Reaction {
  id: string;
  userId: string;
  storyId: string;
  type: ReactionType;
  createdAt: Date;
}

export interface Comment {
  id: string;
  userId: string;
  storyId: string;
  content: string;
  language: string;
  parentCommentId?: string;
  replies?: Comment[];
  moderationStatus: 'approved' | 'flagged' | 'hidden';
  isEdited: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Collection types
export interface Collection {
  id: string;
  creatorId: string;
  title: string;
  description: string;
  coverImage?: string;
  type: 'editorial' | 'community' | 'personal';
  visibility: 'public' | 'private';
  stories?: CollectionStory[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CollectionStory {
  id: string;
  collectionId: string;
  storyId: string;
  story?: Story;
  position: number;
  curatorNote?: string;
  addedAt: Date;
}

// Tag types
export type EmotionTag =
  | 'joy'
  | 'sadness'
  | 'hope'
  | 'fear'
  | 'anger'
  | 'wonder'
  | 'peace'
  | 'grief'
  | 'pride'
  | 'gratitude'
  | 'confusion'
  | 'nostalgia';

export type ExperienceTag =
  | 'daily_life'
  | 'celebration'
  | 'struggle'
  | 'tradition'
  | 'change'
  | 'loss'
  | 'growth'
  | 'discovery'
  | 'connection'
  | 'memory';

export type ReactionType = 'heart' | 'globe' | 'dove' | 'thinking_face' | 'eye';

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code?: string;
  };
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Filter types
export interface StoryFilters {
  continent?: string;
  country?: string;
  emotionTags?: EmotionTag[];
  experienceTags?: ExperienceTag[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  hasMedia?: boolean;
  language?: string;
}
