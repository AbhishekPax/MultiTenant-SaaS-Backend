import { Request, Response, NextFunction } from 'express';
import customerService from '../services/customer.service';
import { IAuthRequest, ICustomerRegisterRequest, ICustomerLoginRequest } from '../types';
import { sendResponse } from '../utils/helpers';
import { BadRequestError } from '../utils/errors';
import { Business } from '../models';  
export const registerCustomer = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const tenantName = req.headers['x-tenant-name'] as string;
    if (!tenantName) {
      throw new BadRequestError(
        'x-tenant-name header is required. Example: x-tenant-name: acme-logistics'
      );
    }
    const business = await Business.findOne({
      where: { tenant_name: tenantName },
    });
    if (!business) {
      throw new BadRequestError(
        `No business found with tenant name "${tenantName}". Check the x-tenant-name header value.`
      );
    }
    const data: ICustomerRegisterRequest = req.body;
    const result = await customerService.register(business.id, data);
    sendResponse(res, 201, 'Customer registered successfully', result);
  } catch (error) {
    next(error);
  }
};
export const loginCustomer = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const tenantName = req.headers['x-tenant-name'] as string;
    if (!tenantName) {
      throw new BadRequestError('x-tenant-name header is required');
    }
    const business = await Business.findOne({
      where: { tenant_name: tenantName },
    });
    if (!business) {
      throw new BadRequestError(`No business found with tenant name "${tenantName}"`);
    }
    const data: ICustomerLoginRequest = req.body;
    const result = await customerService.login(business.id, data);
    sendResponse(res, 200, 'Login successful', result);
  } catch (error) {
    next(error);
  }
};
export const getProfile = async (
  req: IAuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const customerId = req.user!.id;
    const result = await customerService.getProfile(customerId);
    sendResponse(res, 200, 'Profile retrieved successfully', result);
  } catch (error) {
    next(error);
  }
};
export const getCustomersForBusiness = async (
  req: IAuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const businessId = req.user!.id;
    const customerId = req.query.customer_id as string;
    const page = parseInt(req.query.page as string || '1', 10);
    const limit = parseInt(req.query.limit as string || '10', 10);
    const result = await customerService.getCustomersForBusiness(
      businessId,
      customerId,
      page,
      limit
    );
    sendResponse(res, 200, 'Customers retrieved successfully', result);
  } catch (error) {
    next(error);
  }
};