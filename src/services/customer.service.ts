import { Business, Customer } from '../models';
import { ICustomerRegisterRequest, ICustomerLoginRequest, ICustomerService } from '../types';
import { generateToken } from '../utils/jwt';
import { NotFoundError, UnauthorizedError, ConflictError, ValidationError, BadRequestError } from '../utils/errors';
import { validateProfileData } from '../utils/schema-validator';
class CustomerService implements ICustomerService {
  async register(businessId: string, data: ICustomerRegisterRequest) {
    const business = await Business.findByPk(businessId);
    if (!business) {
      throw new NotFoundError('Business (tenant) not found. Check your x-tenant-name header.');
    }
    if (!business.customer_schema || business.customer_schema.length === 0) {
      throw new BadRequestError(
        'This business has not defined a customer schema yet. Please ask the business admin to set up the schema first.'
      );
    }
    const validationErrors = validateProfileData(business.customer_schema, data.profile_data);
    if (Object.keys(validationErrors).length > 0) {
      throw new ValidationError('Profile data validation failed', [validationErrors]);
    }
    const existingCustomer = await Customer.findOne({
      where: {
        business_id: businessId,
        email: data.email,
      },
    });
    if (existingCustomer) {
      throw new ConflictError('A customer with this email already exists for this business');
    }
    const customer = await Customer.create({
      business_id: businessId,
      email: data.email,
      password: data.password,        
      profile_data: data.profile_data, 
    });
    const token = generateToken({
      id: customer.id,
      email: customer.email,
      business_id: businessId,
      role: 'customer',
    });
    return {
      customer: {
        id: customer.id,
        email: customer.email,
      },
      token,
    };
  }
  async login(businessId: string, data: ICustomerLoginRequest) {
    const customer = await Customer.findOne({
      where: {
        business_id: businessId,
        email: data.email,
      },
    });
    if (!customer) {
      throw new UnauthorizedError('Invalid email or password');
    }
    const isPasswordValid = await customer.comparePassword(data.password);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }
    const token = generateToken({
      id: customer.id,
      email: customer.email,
      business_id: businessId,
      role: 'customer',
    });
    return {
      customer: {
        id: customer.id,
        email: customer.email,
      },
      token,
    };
  }
  async getProfile(customerId: string) {
    const customer = await Customer.findByPk(customerId, {
      include: [{
        model: Business,
        as: 'business',                  
        attributes: ['customer_schema'], 
      }],
    });
    if (!customer) {
      throw new NotFoundError('Customer not found');
    }
    return {
      id: customer.id,
      email: customer.email,
      business_id: customer.business_id,
      profile_data: customer.profile_data,
    };
  }
  async getCustomersForBusiness(
    businessId: string,
    customerId?: string,
    page: number = 1,
    limit: number = 10
  ) {
    if (customerId) {
      const customer = await Customer.findOne({
        where: {
          id: customerId,
          business_id: businessId,
        },
        attributes: ['id', 'email', 'profile_data', 'created_at', 'updated_at'],
      });
      if (!customer) {
        throw new NotFoundError('Customer not found under this business');
      }
      return customer;
    }
    const offset = (page - 1) * limit;
    const { count, rows } = await Customer.findAndCountAll({
      where: { business_id: businessId },
      attributes: ['id', 'email', 'profile_data', 'created_at', 'updated_at'],
      limit: limit,                   
      offset: offset,                 
      order: [['created_at', 'DESC']], 
    });
    return {
      total_items: count,
      total_pages: Math.ceil(count / limit),
      current_page: page,
      limit: limit,
      customers: rows,
    };
  }
}
export default new CustomerService();