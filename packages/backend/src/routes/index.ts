import { Router } from 'express';
import authRoutes from './auth.routes';
import storyRoutes from './story.routes';
import userRoutes from './user.routes';

const router = Router();

// API Info
router.get('/', (_req, res) => {
  res.json({
    message: 'Atlas of Humanity API',
    version: process.env.API_VERSION || 'v1',
    documentation: '/api/docs',
    endpoints: {
      auth: '/auth',
      stories: '/stories',
      users: '/users',
    },
  });
});

// Route modules
router.use('/auth', authRoutes);
router.use('/stories', storyRoutes);
router.use('/users', userRoutes);

export default router;
