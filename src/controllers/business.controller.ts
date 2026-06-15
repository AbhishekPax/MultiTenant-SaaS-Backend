import { Request, Response, NextFunction } from 'express';
import businessService from '../services/business.service';
import { IBusinessRegisterRequest, IBusinessLoginRequest } from '../types';
import { sendResponse } from '../utils/helpers';
export const registerBusiness = async (
  req: Request,         
  res: Response,        
  next: NextFunction    
): Promise<void> => {
  try {
    const data: IBusinessRegisterRequest = req.body;
    const result = await businessService.register(data);
    sendResponse(res, 201, 'Business registered successfully', result);
  } catch (error) {
    next(error);
  }
};
export const loginBusiness = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data: IBusinessLoginRequest = req.body;
    const result = await businessService.login(data);
    sendResponse(res, 200, 'Login successful', result);
  } catch (error) {
    next(error);
  }
};