import { DataTypes, Model, Optional } from 'sequelize';
import bcrypt from 'bcryptjs';
import sequelize from '../config/sequelize.config';
interface ICustomerAttributes {
  id: string;
  business_id: string;                    
  email: string;                          
  password: string;                       
  profile_data: Record<string, unknown>;  
  created_at?: Date;
  updated_at?: Date;
}
interface ICustomerCreationAttributes extends Optional<ICustomerAttributes, 'id' | 'profile_data' | 'created_at' | 'updated_at'> {}
class Customer extends Model<ICustomerAttributes, ICustomerCreationAttributes> implements ICustomerAttributes {
  declare id: string;
  declare business_id: string;
  declare email: string;
  declare password: string;
  declare profile_data: Record<string, unknown>;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;
  async comparePassword(candidatePassword: string): Promise<boolean> {
    return bcrypt.compare(candidatePassword, this.password);
  }
}
Customer.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    business_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'businesses',  
        key: 'id',            
      },
      onDelete: 'CASCADE',   
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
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
    profile_data: {
      type: DataTypes.JSONB,
      defaultValue: {},
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'customers',
    modelName: 'Customer',
    indexes: [
      {
        unique: true,
        fields: ['business_id', 'email'],
        name: 'unique_customer_email_per_business',  
      },
    ],
    hooks: {
      beforeCreate: async (customer: Customer) => {
        if (customer.password) {
          const salt = await bcrypt.genSalt(10);
          customer.password = await bcrypt.hash(customer.password, salt);
        }
      },
      beforeUpdate: async (customer: Customer) => {
        if (customer.changed('password')) {
          const salt = await bcrypt.genSalt(10);
          customer.password = await bcrypt.hash(customer.password, salt);
        }
      },
    },
  }
);
export default Customer;