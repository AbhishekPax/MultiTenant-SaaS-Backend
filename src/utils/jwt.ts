import jwt from 'jsonwebtoken';                    
import { IJwtPayload } from '../types';            
import { UnauthorizedError } from './errors';      
const JWT_SECRET: string = process.env.JWT_SECRET || 'fallback_secret_change_me';
const JWT_EXPIRES_IN: string = process.env.JWT_EXPIRES_IN || '1d';
export const generateToken = (payload: IJwtPayload): string => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN as any,  
  });
};
export const verifyToken = (token: string): IJwtPayload => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as IJwtPayload;
    return decoded;
  } catch (error) {
    throw new UnauthorizedError('Invalid or expired token');
  }
};