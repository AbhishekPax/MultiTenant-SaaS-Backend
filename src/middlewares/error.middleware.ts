import { Request, Response, NextFunction } from 'express';
import { AppError, ValidationError } from '../utils/errors';
import { IApiResponse } from '../types';
export const errorHandler = (
  err: Error,                
  _req: Request,             
  res: Response,             
  _next: NextFunction        
): void => {
  console.error('🚨 Error:', {
    name: err.name,           
    message: err.message,     
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
  if (err instanceof AppError) {
    const response: IApiResponse = {
      success: false,
      message: err.message,
      errors: err instanceof ValidationError ? err.errors : undefined,
    };
    res.status(err.statusCode).json(response);
    return;
  }
  if (err.name === 'SequelizeValidationError') {
    const sequelizeError = err as any;  
    const response: IApiResponse = {
      success: false,
      message: 'Validation error',
      errors: sequelizeError.errors.map((e: any) => ({
        field: e.path,       
        message: e.message,  
      })),
    };
    res.status(422).json(response);
    return;
  }
  if (err.name === 'SequelizeUniqueConstraintError') {
    const sequelizeError = err as any;
    const fields = sequelizeError.errors.map((e: any) => e.path).join(', ');
    const response: IApiResponse = {
      success: false,
      message: `Duplicate entry. The following field(s) must be unique: ${fields}`,
    };
    res.status(409).json(response);
    return;
  }
  if (err.name === 'SyntaxError' && 'body' in err) {
    const response: IApiResponse = {
      success: false,
      message: 'Invalid JSON in request body. Please check your JSON syntax.',
    };
    res.status(400).json(response);
    return;
  }
  const response: IApiResponse = {
    success: false,
    message: process.env.NODE_ENV === 'development'
      ? err.message                    
      : 'Internal server error',       
  };
  res.status(500).json(response);
};