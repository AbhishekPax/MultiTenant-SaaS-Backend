import { Response, NextFunction } from 'express';
import schemaService from '../services/schema.service';
import { IAuthRequest, ISchemaCreateRequest } from '../types';
import { sendResponse } from '../utils/helpers';
export const createSchema = async (
  req: IAuthRequest,    
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const businessId = req.user!.id;
    const { fields }: ISchemaCreateRequest = req.body;
    const result = await schemaService.createSchema(businessId, fields);
    sendResponse(res, 201, 'Schema created successfully', { fields: result });
  } catch (error) {
    next(error);
  }
};
export const getSchema = async (
  req: IAuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const businessId = req.user!.id;
    const result = await schemaService.getSchema(businessId);
    sendResponse(res, 200, 'Schema retrieved successfully', { fields: result });
  } catch (error) {
    next(error);
  }
};
export const updateSchema = async (
  req: IAuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const businessId = req.user!.id;
    const { fields }: ISchemaCreateRequest = req.body;
    const result = await schemaService.updateSchema(businessId, fields);
    sendResponse(res, 200, 'Schema updated successfully', { fields: result });
  } catch (error) {
    next(error);
  }
};