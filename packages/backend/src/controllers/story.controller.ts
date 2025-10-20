import { Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { StoryService } from '../services/story.service';
import { ApiError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth.middleware';

const storyService = new StoryService();

export class StoryController {
  async createStory(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new ApiError(401, 'Not authenticated');
      }

      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw new ApiError(400, errors.array()[0].msg);
      }

      const storyData = {
        ...req.body,
        authorId: req.user.id,
      };

      const story = await storyService.createStory(storyData);

      res.status(201).json({
        success: true,
        data: story,
      });
    } catch (error) {
      next(error);
    }
  }

  async getStories(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const filters = {
        latitude: req.query.latitude ? parseFloat(req.query.latitude as string) : undefined,
        longitude: req.query.longitude ? parseFloat(req.query.longitude as string) : undefined,
        radius: req.query.radius ? parseFloat(req.query.radius as string) : undefined,
        emotionTags: req.query.emotionTags
          ? (req.query.emotionTags as string).split(',')
          : undefined,
        experienceTags: req.query.experienceTags
          ? (req.query.experienceTags as string).split(',')
          : undefined,
        language: req.query.language as string,
        hasMedia: req.query.hasMedia ? req.query.hasMedia === 'true' : undefined,
        page: req.query.page ? parseInt(req.query.page as string) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 20,
      };

      const result = await storyService.getStories(filters);

      res.status(200).json({
        success: true,
        data: result.stories,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  async getStoryById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const userId = req.user?.id;

      const story = await storyService.getStoryById(id, userId);

      res.status(200).json({
        success: true,
        data: story,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateStory(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new ApiError(401, 'Not authenticated');
      }

      const { id } = req.params;
      const updates = req.body;

      const story = await storyService.updateStory(id, req.user.id, updates);

      res.status(200).json({
        success: true,
        data: story,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteStory(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new ApiError(401, 'Not authenticated');
      }

      const { id } = req.params;

      const result = await storyService.deleteStory(id, req.user.id);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getNearbyStories(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const latitude = parseFloat(req.query.latitude as string);
      const longitude = parseFloat(req.query.longitude as string);
      const radius = req.query.radius ? parseFloat(req.query.radius as string) : 50;

      if (!latitude || !longitude) {
        throw new ApiError(400, 'Latitude and longitude are required');
      }

      const result = await storyService.getNearbyStories(latitude, longitude, radius);

      res.status(200).json({
        success: true,
        data: result.stories,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  async getUserStories(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;
      const page = req.query.page ? parseInt(req.query.page as string) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;

      const result = await storyService.getUserStories(userId, page, limit);

      res.status(200).json({
        success: true,
        data: result.stories,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  async addReaction(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new ApiError(401, 'Not authenticated');
      }

      const { id: storyId } = req.params;
      const { type } = req.body;

      if (!type) {
        throw new ApiError(400, 'Reaction type is required');
      }

      // Check if user already reacted
      const existingReaction = await prisma.reaction.findUnique({
        where: {
          userId_storyId: {
            userId: req.user.id,
            storyId,
          },
        },
      });

      if (existingReaction) {
        // Update reaction
        const reaction = await prisma.reaction.update({
          where: { id: existingReaction.id },
          data: { type },
        });

        res.status(200).json({
          success: true,
          data: reaction,
        });
        return;
      }

      // Create new reaction
      const reaction = await prisma.reaction.create({
        data: {
          userId: req.user.id,
          storyId,
          type,
        },
      });

      res.status(201).json({
        success: true,
        data: reaction,
      });
    } catch (error) {
      next(error);
    }
  }

  async removeReaction(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new ApiError(401, 'Not authenticated');
      }

      const { id: storyId } = req.params;

      await prisma.reaction.deleteMany({
        where: {
          userId: req.user.id,
          storyId,
        },
      });

      res.status(200).json({
        success: true,
        data: { message: 'Reaction removed' },
      });
    } catch (error) {
      next(error);
    }
  }

  async addComment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new ApiError(401, 'Not authenticated');
      }

      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw new ApiError(400, errors.array()[0].msg);
      }

      const { id: storyId } = req.params;
      const { content, language, parentCommentId } = req.body;

      const comment = await prisma.comment.create({
        data: {
          userId: req.user.id,
          storyId,
          content,
          language: language || 'en',
          parentCommentId: parentCommentId || null,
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
        },
      });

      res.status(201).json({
        success: true,
        data: comment,
      });
    } catch (error) {
      next(error);
    }
  }
}

// Import prisma for reactions and comments
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
