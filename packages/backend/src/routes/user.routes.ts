import { Router } from 'express';

const router = Router();

// GET /api/v1/users/me - Get current user profile
router.get('/me', (_req, res) => {
  res.json({ message: 'Get current user endpoint - Coming soon' });
});

// PUT /api/v1/users/me - Update current user profile
router.put('/me', (_req, res) => {
  res.json({ message: 'Update current user endpoint - Coming soon' });
});

// GET /api/v1/users/:id - Get user by ID
router.get('/:id', (req, res) => {
  res.json({ message: 'Get user by ID endpoint - Coming soon', id: req.params.id });
});

export default router;
