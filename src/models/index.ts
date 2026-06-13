import Business from './business.model';
import Customer from './customer.model';
import BulkUpload from './bulk-upload.model';
Business.hasMany(Customer, {
  foreignKey: 'business_id',  
  as: 'customers',            
});
Customer.belongsTo(Business, {
  foreignKey: 'business_id',  
  as: 'business',             
});
Business.hasMany(BulkUpload, {
  foreignKey: 'business_id',
  as: 'bulk_uploads',
});
BulkUpload.belongsTo(Business, {
  foreignKey: 'business_id',
  as: 'business',
});
export { Business, Customer, BulkUpload };