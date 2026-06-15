import { Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { UnauthorizedError, ForbiddenError } from '../utils/errors';
import { IAuthRequest, IJwtPayload } from '../types';
export const authenticate = (
  req: IAuthRequest,     
  _res: Response,        
  next: NextFunction     
): void => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      throw new UnauthorizedError('No authentication token provided. Please log in.');
    }
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      throw new UnauthorizedError('Invalid token format. Use: Bearer <token>');
    }
    const token = parts[1];  
    const decoded: IJwtPayload = verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    next(error);
  }
};
export const authorize = (...roles: Array<'business' | 'customer'>) => {
  return (req: IAuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }
    if (!roles.includes(req.user.role)) {
      return next(new ForbiddenError('You do not have permission to access this resource'));
    }
    next();
  };
};