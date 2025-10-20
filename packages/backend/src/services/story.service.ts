import { PrismaClient } from '@prisma/client';
import { ApiError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

export interface CreateStoryData {
  authorId: string;
  title: string;
  body: string;
  language: string;
  latitude: number;
  longitude: number;
  locationName: string;
  locationPrecision?: string;
  storyDate?: Date;
  isMemory?: boolean;
  primaryMedia?: string;
  emotionTags: string[];
  experienceTags?: string[];
  culturalTags?: string[];
  visibility?: string;
  contentWarning?: boolean;
}

export interface GetStoriesFilters {
  latitude?: number;
  longitude?: number;
  radius?: number; // in kilometers
  emotionTags?: string[];
  experienceTags?: string[];
  language?: string;
  hasMedia?: boolean;
  visibility?: string;
  page?: number;
  limit?: number;
}

export class StoryService {
  async createStory(data: CreateStoryData) {
    const {
      authorId,
      title,
      body,
      language,
      latitude,
      longitude,
      locationName,
      locationPrecision = 'city',
      storyDate,
      isMemory = false,
      primaryMedia,
      emotionTags,
      experienceTags = [],
      culturalTags = [],
      visibility = 'public',
      contentWarning = false,
    } = data;

    // Create story
    const story = await prisma.story.create({
      data: {
        authorId,
        title,
        body,
        language,
        latitude,
        longitude,
        locationName,
        locationPrecision,
        storyDate: storyDate || new Date(),
        isMemory,
        primaryMedia,
        emotionTags,
        experienceTags,
        culturalTags,
        visibility,
        contentWarning,
        moderationStatus: 'pending', // First 3 posts need review
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            profile: {
              select: {
                displayName: true,
                avatar: true,
              },
            },
          },
        },
      },
    });

    return story;
  }

  async getStories(filters: GetStoriesFilters = {}) {
    const {
      latitude,
      longitude,
      radius = 50, // default 50km
      emotionTags = [],
      experienceTags = [],
      language,
      hasMedia,
      visibility = 'public',
      page = 1,
      limit = 20,
    } = filters;

    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {
      visibility,
      moderationStatus: 'approved',
    };

    // Emotion tags filter
    if (emotionTags.length > 0) {
      where.emotionTags = {
        hasSome: emotionTags,
      };
    }

    // Experience tags filter
    if (experienceTags.length > 0) {
      where.experienceTags = {
        hasSome: experienceTags,
      };
    }

    // Language filter
    if (language) {
      where.language = language;
    }

    // Media filter
    if (hasMedia !== undefined) {
      if (hasMedia) {
        where.primaryMedia = { not: null };
      } else {
        where.primaryMedia = null;
      }
    }

    // Location-based filter (if provided)
    if (latitude !== undefined && longitude !== undefined) {
      // For now, we'll use a simple bounding box
      // In production, use PostGIS ST_DWithin for proper geospatial queries
      const latDelta = radius / 111; // roughly 111km per degree
      const lngDelta = radius / (111 * Math.cos((latitude * Math.PI) / 180));

      where.latitude = {
        gte: latitude - latDelta,
        lte: latitude + latDelta,
      };
      where.longitude = {
        gte: longitude - lngDelta,
        lte: longitude + lngDelta,
      };
    }

    // Fetch stories with pagination
    const [stories, total] = await Promise.all([
      prisma.story.findMany({
        where,
        include: {
          author: {
            select: {
              id: true,
              username: true,
              profile: {
                select: {
                  displayName: true,
                  avatar: true,
                  identityMode: true,
                },
              },
            },
          },
          reactions: {
            select: {
              id: true,
              type: true,
              userId: true,
            },
          },
          comments: {
            select: {
              id: true,
            },
          },
          mediaFiles: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),
      prisma.story.count({ where }),
    ]);

    return {
      stories,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getStoryById(storyId: string, userId?: string) {
    const story = await prisma.story.findUnique({
      where: { id: storyId },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            profile: {
              select: {
                displayName: true,
                avatar: true,
                bio: true,
                identityMode: true,
              },
            },
          },
        },
        reactions: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
              },
            },
          },
        },
        comments: {
          where: {
            parentCommentId: null, // Top-level comments only
          },
          include: {
            user: {
              select: {
                id: true,
                username: true,
                profile: {
                  select: {
                    displayName: true,
                    avatar: true,
                  },
                },
              },
            },
            replies: {
              include: {
                user: {
                  select: {
                    id: true,
                    username: true,
                    profile: {
                      select: {
                        displayName: true,
                        avatar: true,
                      },
                    },
                  },
                },
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
        mediaFiles: true,
        parentStory: {
          select: {
            id: true,
            title: true,
            author: {
              select: {
                username: true,
              },
            },
          },
        },
        replies: {
          select: {
            id: true,
            title: true,
            locationName: true,
            author: {
              select: {
                username: true,
              },
            },
          },
        },
      },
    });

    if (!story) {
      throw new ApiError(404, 'Story not found');
    }

    // Check visibility
    if (story.visibility === 'unlisted') {
      // Only author can see unlisted stories
      if (!userId || userId !== story.authorId) {
        throw new ApiError(403, 'This story is private');
      }
    }

    // Increment view count
    await prisma.story.update({
      where: { id: storyId },
      data: {
        viewCount: {
          increment: 1,
        },
      },
    });

    return story;
  }

  async updateStory(storyId: string, userId: string, updates: Partial<CreateStoryData>) {
    // Check ownership
    const story = await prisma.story.findUnique({
      where: { id: storyId },
    });

    if (!story) {
      throw new ApiError(404, 'Story not found');
    }

    if (story.authorId !== userId) {
      throw new ApiError(403, 'You can only update your own stories');
    }

    // Update story
    const updatedStory = await prisma.story.update({
      where: { id: storyId },
      data: updates,
      include: {
        author: {
          select: {
            id: true,
            username: true,
            profile: {
              select: {
                displayName: true,
                avatar: true,
              },
            },
          },
        },
      },
    });

    return updatedStory;
  }

  async deleteStory(storyId: string, userId: string) {
    // Check ownership
    const story = await prisma.story.findUnique({
      where: { id: storyId },
    });

    if (!story) {
      throw new ApiError(404, 'Story not found');
    }

    if (story.authorId !== userId) {
      throw new ApiError(403, 'You can only delete your own stories');
    }

    // Delete story (cascade will handle related records)
    await prisma.story.delete({
      where: { id: storyId },
    });

    return { message: 'Story deleted successfully' };
  }

  async getNearbyStories(latitude: number, longitude: number, radius: number = 50) {
    return this.getStories({ latitude, longitude, radius });
  }

  async getUserStories(userId: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [stories, total] = await Promise.all([
      prisma.story.findMany({
        where: { authorId: userId },
        include: {
          author: {
            select: {
              id: true,
              username: true,
              profile: {
                select: {
                  displayName: true,
                  avatar: true,
                },
              },
            },
          },
          reactions: true,
          comments: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),
      prisma.story.count({ where: { authorId: userId } }),
    ]);

    return {
      stories,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
