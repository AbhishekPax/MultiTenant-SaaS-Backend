import { DataTypes, Model, Optional } from 'sequelize';  
import bcrypt from 'bcryptjs';                             
import sequelize from '../config/sequelize.config';        
import { ISchemaField } from '../types';                   
interface IBusinessAttributes {
  id: string;
  business_name: string;
  tenant_name: string;              
  email: string;
  password: string;
  customer_schema: ISchemaField[];
  created_at?: Date;
  updated_at?: Date;                
}
interface IBusinessCreationAttributes extends Optional<IBusinessAttributes, 'id' | 'tenant_name' | 'customer_schema' | 'created_at' | 'updated_at'> {}
class Business extends Model<IBusinessAttributes, IBusinessCreationAttributes> implements IBusinessAttributes {
  declare id: string;
  declare business_name: string;
  declare tenant_name: string;      
  declare email: string;
  declare password: string;
  declare customer_schema: ISchemaField[];
  declare readonly created_at: Date;
  declare readonly updated_at: Date;
  async comparePassword(candidatePassword: string): Promise<boolean> {
    return bcrypt.compare(candidatePassword, this.password);
  }
}
Business.init(
  {
    id: {
      type: DataTypes.UUID,                   
      defaultValue: DataTypes.UUIDV4,         
      primaryKey: true,                       
    },
    business_name: {
      type: DataTypes.STRING(255),  
      allowNull: false,             
      validate: {
        notEmpty: {                  
          msg: 'Business name cannot be empty',  
        },
        len: {                       
          args: [2, 255],
          msg: 'Business name must be between 2 and 255 characters',
        },
      },
    },
    tenant_name: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,    
      validate: {
        is: {
          args: /^[a-z0-9]+$/i,
          msg: 'Tenant name must contain only letters and numbers',
        },
      },
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,    
      validate: {
        isEmail: {      
          msg: 'Must be a valid email address',
        },
      },
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        len: {
          args: [8, 255],  
          msg: 'Password must be at least 8 characters long',
        },
      },
    },
    customer_schema: {
      type: DataTypes.JSONB,        
      defaultValue: [],             
      allowNull: false,
    },
  },
  {
    sequelize,            
    tableName: 'businesses',  
    modelName: 'Business',    
    hooks: {
      beforeValidate: async (business: Business) => {
        if (!business.tenant_name && business.business_name) {
          let generatedName = business.business_name
            .toLowerCase()                    
            .replace(/\s+/g, '')              
            .replace(/[^a-z0-9]+/g, '');      
          const existingBusiness = await Business.findOne({ where: { tenant_name: generatedName } });
          if (existingBusiness) {
            generatedName = `${generatedName}${Date.now()}`;
          }
          business.tenant_name = generatedName;
        }
      },
      beforeCreate: async (business: Business) => {
        if (business.password) {
          const salt = await bcrypt.genSalt(10);
          business.password = await bcrypt.hash(business.password, salt);
        }
      },
      beforeUpdate: async (business: Business) => {
        if (business.changed('password')) {
          const salt = await bcrypt.genSalt(10);
          business.password = await bcrypt.hash(business.password, salt);
        }
      },
    },
  }
);
export default Business;