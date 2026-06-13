import { Request } from 'express'; 
export enum FieldType {
  TEXT = 'text',       
  NUMBER = 'number',   
  PHONE = 'phone',     
  EMAIL = 'email',     
  PINCODE = 'pincode', 
  GROUP = 'group',     
}
export enum BulkUploadStatus {
  PENDING = 'pending',         
  PROCESSING = 'processing',   
  COMPLETED = 'completed',     
  FAILED = 'failed',           
  PARTIAL = 'partial',         
}
export interface ISchemaField {
  field_name: string;           
  field_type: FieldType;        
  is_required: boolean;         
  is_array: boolean;            
  min_length?: number;          
  max_length?: number;          
  regex_pattern?: string;       
  sub_fields?: ISchemaField[];  
}
export interface IBusinessRegisterRequest {
  business_name: string;  
  email: string;          
  password: string;       
}
export interface IBusinessLoginRequest {
  email: string;     
  password: string;  
}
export interface ISchemaCreateRequest {
  fields: ISchemaField[];  
}
export interface ICustomerRegisterRequest {
  email: string;                            
  password: string;                         
  profile_data: Record<string, unknown>;    
}
export interface ICustomerLoginRequest {
  email: string;
  password: string;
}
export interface IJwtBusinessPayload {
  id: string;              
  email: string;           
  role: 'business';        
}
export interface IJwtCustomerPayload {
  id: string;              
  email: string;           
  business_id: string;     
  role: 'customer';        
}
export type IJwtPayload = IJwtBusinessPayload | IJwtCustomerPayload;
export interface IAuthRequest extends Request {
  user?: IJwtPayload;  
}
export interface IApiResponse<T = unknown> {
  success: boolean;    
  message: string;     
  data?: T;            
  errors?: unknown[];  
}
export interface IBulkUploadResult {
  total_rows: number;       
  successful_rows: number;  
  failed_rows: number;      
  error_file_url?: string;  
}
export interface IRowError {
  row_number: number;                 
  errors: Record<string, string[]>;   
  row_data: Record<string, unknown>;  
}
export interface IUploadProgress {
  upload_id: string;              
  status: BulkUploadStatus;      
  total_rows: number;            
  processed_rows: number;        
  successful_rows: number;       
  failed_rows: number;           
  percentage: number;            
  error_file_url?: string;       
  created_at: Date;              
  updated_at: Date;              
}
export interface IBusinessService {
  register(data: IBusinessRegisterRequest): Promise<{ business: { id: string; business_name: string; email: string }; token: string }>;
  login(data: IBusinessLoginRequest): Promise<{ business: { id: string; business_name: string; email: string }; token: string }>;
}
export interface ISchemaService {
  createSchema(businessId: string, fields: ISchemaField[]): Promise<ISchemaField[]>;
  getSchema(businessId: string): Promise<ISchemaField[]>;
  updateSchema(businessId: string, fields: ISchemaField[]): Promise<ISchemaField[]>;
}
export interface ICustomerService {
  register(businessId: string, data: ICustomerRegisterRequest): Promise<{ customer: { id: string; email: string }; token: string }>;
  login(businessId: string, data: ICustomerLoginRequest): Promise<{ customer: { id: string; email: string }; token: string }>;
  getProfile(customerId: string): Promise<Record<string, unknown>>;
  getCustomersForBusiness(businessId:string,customerId?:string): Promise<any>; 
}