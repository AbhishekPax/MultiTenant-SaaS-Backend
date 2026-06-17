import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';
import { Business, Customer, BulkUpload } from '../models';
import { BulkUploadStatus, ISchemaField, IRowError } from '../types';
import { NotFoundError, BadRequestError, ForbiddenError } from '../utils/errors';
import { validateProfileData } from '../utils/schema-validator';
import sequelize from '../config/sequelize.config';
const BATCH_SIZE = 100;
class BulkUploadService {
  async initiateUpload(businessId: string, filePath: string, originalFilename: string) {
    const business = await Business.findByPk(businessId);
    if (!business) {
      throw new NotFoundError('Business not found');
    }
    if (!business.customer_schema || business.customer_schema.length === 0) {
      throw new BadRequestError('Business has no customer schema defined. Define a schema first.');
    }
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows: Record<string, unknown>[] = XLSX.utils.sheet_to_json(sheet);
    if (rows.length === 0) {
      throw new BadRequestError('The Excel file contains no data rows');
    }
    const upload = await BulkUpload.create({
      business_id: businessId,
      original_filename: originalFilename,
      total_rows: rows.length,
    });
    this.processFile(upload.id, businessId, business.customer_schema, rows, filePath)
      .catch((error) => {
        console.error(`Error processing upload ${upload.id}:`, error);
        BulkUpload.update(
          { status: BulkUploadStatus.FAILED },
          { where: { id: upload.id } }
        );
      });
    return {
      upload_id: upload.id,
      status: BulkUploadStatus.PENDING,
      total_rows: rows.length,
      message: 'File upload started. Use the upload_id to check progress.',
    };
  }
  private async processFile(
    uploadId: string,
    businessId: string,
    schema: ISchemaField[],
    rows: Record<string, unknown>[],
    filePath: string
  ): Promise<void> {
    await BulkUpload.update(
      { status: BulkUploadStatus.PROCESSING },
      { where: { id: uploadId } }
    );
    let successCount = 0;
    let failCount = 0;
    const allErrors: IRowError[] = [];  
    const totalBatches = Math.ceil(rows.length / BATCH_SIZE);
    for (let batchIndex = 0; batchIndex < totalBatches; batchIndex++) {
      const start = batchIndex * BATCH_SIZE;
      const end = Math.min(start + BATCH_SIZE, rows.length);
      const batch = rows.slice(start, end);  
      for (let i = 0; i < batch.length; i++) {
        const rowIndex = start + i;   
        const rowData = batch[i];
        const rowNumber = rowIndex + 2; 
        try {
          const profileData = this.unflattenData(rowData, schema);
          const validationErrors = validateProfileData(schema, profileData);
          if (Object.keys(validationErrors).length > 0) {
            failCount++;
            allErrors.push({
              row_number: rowNumber,
              errors: validationErrors,
              row_data: rowData,
            });
            continue;  
          }
          const email = rowData['email'] as string;
          if (!email) {
            failCount++;
            allErrors.push({
              row_number: rowNumber,
              errors: { email: ['Email is required for customer creation'] },
              row_data: rowData,
            });
            continue;
          }
          const existing = await Customer.findOne({
            where: { business_id: businessId, email },
          });
          if (existing) {
            failCount++;
            allErrors.push({
              row_number: rowNumber,
              errors: { email: ['A customer with this email already exists'] },
              row_data: rowData,
            });
            continue;
          }
          await Customer.create({
            business_id: businessId,
            email,
            password: 'TempPassword123!',  
            profile_data: profileData,
          });
          successCount++;
        } catch (error) {
          failCount++;
          allErrors.push({
            row_number: rowNumber,
            errors: { _general: [(error as Error).message || 'Unknown error processing row'] },
            row_data: rowData,
          });
        }
      }
      await BulkUpload.update(
        {
          processed_rows: end,
          successful_rows: successCount,
          failed_rows: failCount,
        },
        { where: { id: uploadId } }
      );
    }
    let errorFilePath: string | null = null;
    if (allErrors.length > 0) {
      errorFilePath = await this.generateErrorReport(uploadId, allErrors, schema);
    }
    const finalStatus = failCount === 0
      ? BulkUploadStatus.COMPLETED                        
      : successCount === 0
        ? BulkUploadStatus.FAILED                          
        : BulkUploadStatus.PARTIAL;                        
    await BulkUpload.update(
      {
        status: finalStatus,
        processed_rows: rows.length,
        successful_rows: successCount,
        failed_rows: failCount,
        error_file_path: errorFilePath,
      },
      { where: { id: uploadId } }
    );
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);  
      }
    } catch (cleanupError) {
      console.error('Failed to cleanup uploaded file:', cleanupError);
    }
  }
  private async generateErrorReport(
    uploadId: string,
    errors: IRowError[],
    schema: ISchemaField[]
  ): Promise<string> {
    const errorsDir = path.join(process.cwd(), 'uploads', 'errors');
    if (!fs.existsSync(errorsDir)) {
      fs.mkdirSync(errorsDir, { recursive: true });  
    }
    const reportData = errors.map((err) => ({
      row_number: err.row_number,
      ...err.row_data,  
      errors: Object.entries(err.errors)
        .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
        .join(' | '),  
    }));
    const workbook = XLSX.utils.book_new();  
    const worksheet = XLSX.utils.json_to_sheet(reportData);
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Error Report');
    const errorFilePath = path.join(errorsDir, `error_report_${uploadId}.xlsx`);
    XLSX.writeFile(workbook, errorFilePath);
    return errorFilePath;
  }
  private unflattenData(
    rowData: Record<string, unknown>,
    schema: ISchemaField[]
  ): Record<string, unknown> {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(rowData)) {
      if (!key.includes('.')) {
        result[key] = value;
      }
    }
    for (const [key, value] of Object.entries(rowData)) {
      if (key.includes('.')) {
        const parts = key.split('.');
        let current: Record<string, unknown> = result;
        for (let i = 0; i < parts.length - 1; i++) {
          if (!current[parts[i]] || typeof current[parts[i]] !== 'object') {
            current[parts[i]] = {};
          }
          current = current[parts[i]] as Record<string, unknown>;
        }
        current[parts[parts.length - 1]] = value;
      }
    }
    return result;
  }
  async getUploadStatus(uploadId: string, businessId: string) {
    const upload = await BulkUpload.findByPk(uploadId);
    if (!upload) {
      throw new NotFoundError('Upload not found');
    }
    if (upload.business_id !== businessId) {
      throw new ForbiddenError('You can only view your own uploads');
    }
    return {
      upload_id: upload.id,
      status: upload.status,
      total_rows: upload.total_rows,
      processed_rows: upload.processed_rows,
      successful_rows: upload.successful_rows,
      failed_rows: upload.failed_rows,
      percentage: upload.total_rows > 0
        ? Math.round((upload.processed_rows / upload.total_rows) * 100 * 100) / 100
        : 0,
      has_error_report: !!upload.error_file_path,  
      created_at: upload.created_at,
      updated_at: upload.updated_at,
    };
  }
  async getErrorFilePath(uploadId: string, businessId: string): Promise<string> {
    const upload = await BulkUpload.findByPk(uploadId);
    if (!upload) {
      throw new NotFoundError('Upload not found');
    }
    if (upload.business_id !== businessId) {
      throw new ForbiddenError('You can only download your own error reports');
    }
    if (!upload.error_file_path) {
      throw new NotFoundError('No error report available for this upload');
    }
    if (!fs.existsSync(upload.error_file_path)) {
      throw new NotFoundError('Error report file not found on server');
    }
    return upload.error_file_path;
  }
  async getAllUploads(businessId: string) {
    const uploads = await BulkUpload.findAll({
      where: { business_id: businessId },
      order: [['created_at', 'DESC']],  
    });
    return uploads.map((upload) => ({
      upload_id: upload.id,
      original_filename: upload.original_filename,
      status: upload.status,
      total_rows: upload.total_rows,
      processed_rows: upload.processed_rows,
      successful_rows: upload.successful_rows,
      failed_rows: upload.failed_rows,
      percentage: upload.total_rows > 0
        ? Math.round((upload.processed_rows / upload.total_rows) * 100 * 100) / 100
        : 0,
      has_error_report: !!upload.error_file_path,
      created_at: upload.created_at,
      updated_at: upload.updated_at,
    }));
  }
}
export default new BulkUploadService();