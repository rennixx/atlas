import { Router } from 'express';
import { StoryController } from '../controllers/story.controller';
import { storyValidation, commentValidation } from '../utils/validation';
import { authenticate, optionalAuth } from '../middleware/auth.middleware';

const router = Router();
const storyController = new StoryController();

// GET /api/v1/stories - Get all stories with filters (public)
router.get('/', optionalAuth, storyController.getStories);

// GET /api/v1/stories/nearby - Get nearby stories (public)
router.get('/nearby', optionalAuth, storyController.getNearbyStories);

// GET /api/v1/stories/user/:userId - Get user's stories (public)
router.get('/user/:userId', optionalAuth, storyController.getUserStories);

// GET /api/v1/stories/:id - Get single story (public with optional auth)
router.get('/:id', optionalAuth, storyController.getStoryById);

// POST /api/v1/stories - Create new story (protected)
router.post('/', authenticate, storyValidation, storyController.createStory);

// PUT /api/v1/stories/:id - Update story (protected)
router.put('/:id', authenticate, storyController.updateStory);

// DELETE /api/v1/stories/:id - Delete story (protected)
router.delete('/:id', authenticate, storyController.deleteStory);

// POST /api/v1/stories/:id/reactions - Add reaction to story (protected)
router.post('/:id/reactions', authenticate, storyController.addReaction);

// DELETE /api/v1/stories/:id/reactions - Remove reaction (protected)
router.delete('/:id/reactions', authenticate, storyController.removeReaction);

// POST /api/v1/stories/:id/comments - Add comment to story (protected)
router.post('/:id/comments', authenticate, commentValidation, storyController.addComment);

export default router;
