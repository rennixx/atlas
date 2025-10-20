import { body } from 'express-validator';

export const registerValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('username')
    .trim()
    .isLength({ min: 3, max: 20 })
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username must be 3-20 characters and contain only letters, numbers, and underscores'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
];

export const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
];

export const storyValidation = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Title must be between 5 and 100 characters'),
  body('body')
    .trim()
    .isLength({ min: 50, max: 2000 })
    .withMessage('Story body must be between 50 and 2000 characters'),
  body('latitude')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  body('longitude')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
  body('locationName')
    .trim()
    .notEmpty()
    .withMessage('Location name is required'),
  body('language')
    .trim()
    .isLength({ min: 2, max: 5 })
    .withMessage('Language code is required'),
  body('emotionTags')
    .isArray({ min: 1, max: 3 })
    .withMessage('Select 1-3 emotion tags'),
];

export const commentValidation = [
  body('content')
    .trim()
    .isLength({ min: 50, max: 500 })
    .withMessage('Comment must be between 50 and 500 characters'),
];
