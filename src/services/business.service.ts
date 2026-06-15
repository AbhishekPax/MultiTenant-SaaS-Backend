import { Business } from '../models';
import { IBusinessRegisterRequest, IBusinessLoginRequest, IBusinessService } from '../types';
import { generateToken } from '../utils/jwt';
import { ConflictError, UnauthorizedError } from '../utils/errors';
class BusinessService implements IBusinessService {
  async register(data: IBusinessRegisterRequest) {
    const existingBusiness = await Business.findOne({
      where: { email: data.email },
    });
    if (existingBusiness) {
      throw new ConflictError('A business with this email already exists');
    }
    const business = await Business.create({
      business_name: data.business_name,
      email: data.email,
      password: data.password,  
    });
    const token = generateToken({
      id: business.id,
      email: business.email,
      role: 'business',  
    });
    return {
      business: {
        id: business.id,
        business_name: business.business_name,
        tenant_name: business.tenant_name,   
        email: business.email,
      },
      token,
    };
  }
  async login(data: IBusinessLoginRequest) {
    const business = await Business.findOne({
      where: { email: data.email },
    });
    if (!business) {
      throw new UnauthorizedError('Invalid email or password');
    }
    const isPasswordValid = await business.comparePassword(data.password);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }
    const token = generateToken({
      id: business.id,
      email: business.email,
      role: 'business',
    });
    return {
      business: {
        id: business.id,
        business_name: business.business_name,
        tenant_name: business.tenant_name,   
        email: business.email,
      },
      token,
    };
  }
}
export default new BusinessService();