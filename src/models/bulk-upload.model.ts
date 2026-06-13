import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/sequelize.config';
import { BulkUploadStatus } from '../types';
interface IBulkUploadAttributes {
  id: string;
  business_id: string;              
  original_filename: string;         
  status: BulkUploadStatus;         
  total_rows: number;               
  processed_rows: number;           
  successful_rows: number;          
  failed_rows: number;              
  error_file_path: string | null;   
  created_at?: Date;
  updated_at?: Date;
}
interface IBulkUploadCreationAttributes extends Optional<IBulkUploadAttributes,
  'id' | 'status' | 'total_rows' | 'processed_rows' | 'successful_rows' | 'failed_rows' | 'error_file_path' | 'created_at' | 'updated_at'
> {}
class BulkUpload extends Model<IBulkUploadAttributes, IBulkUploadCreationAttributes> implements IBulkUploadAttributes {
  declare id: string;
  declare business_id: string;
  declare original_filename: string;
  declare status: BulkUploadStatus;
  declare total_rows: number;
  declare processed_rows: number;
  declare successful_rows: number;
  declare failed_rows: number;
  declare error_file_path: string | null;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;
}
BulkUpload.init(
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
    original_filename: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(...Object.values(BulkUploadStatus)),  
      defaultValue: BulkUploadStatus.PENDING,
      allowNull: false,
    },
    total_rows: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false,
    },
    processed_rows: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false,
    },
    successful_rows: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false,
    },
    failed_rows: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false,
    },
    error_file_path: {
      type: DataTypes.STRING(1000),
      allowNull: true,   
    },
  },
  {
    sequelize,
    tableName: 'bulk_uploads',
    modelName: 'BulkUpload',
  }
);
export default BulkUpload;