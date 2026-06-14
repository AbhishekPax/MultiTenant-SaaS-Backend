import { Response } from 'express';       
import { IApiResponse } from '../types';   
export const sendResponse = <T>(
  res: Response,
  statusCode: number,
  message: string,
  data?: T
): void => {
  const response: IApiResponse<T> = {
    success: statusCode >= 200 && statusCode < 300,  
    message,
    data,
  };
  res.status(statusCode).json(response);
};