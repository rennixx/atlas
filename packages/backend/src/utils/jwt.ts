import jwt from 'jsonwebtoken';

export interface JWTPayload {
  id: string;
  email: string;
  username: string;
}

const getJWTSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not defined in environment variables');
  }
  return secret;
};

export const generateAccessToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, getJWTSecret(), {
    expiresIn: '15m',
  });
};

export const generateRefreshToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, getJWTSecret(), {
    expiresIn: '90d',
  });
};

export const verifyToken = (token: string): JWTPayload => {
  return jwt.verify(token, getJWTSecret()) as JWTPayload;
};
