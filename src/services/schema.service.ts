import { Business } from '../models';
import { ISchemaField, ISchemaService, FieldType } from '../types';
import { NotFoundError, BadRequestError, ValidationError } from '../utils/errors';
class SchemaService implements ISchemaService {
  async createSchema(businessId: string, fields: ISchemaField[]): Promise<ISchemaField[]> {
    const business = await Business.findByPk(businessId);
    if (!business) {
      throw new NotFoundError('Business not found');
    }
    if (business.customer_schema && business.customer_schema.length > 0) {
      throw new BadRequestError('Schema already exists. Use PUT to update it.');
    }
    this.validateSchemaFields(fields);
    await business.update({ customer_schema: fields });
    return business.customer_schema;
  }
  async getSchema(businessId: string): Promise<ISchemaField[]> {
    const business = await Business.findByPk(businessId);
    if (!business) {
      throw new NotFoundError('Business not found');
    }
    return business.customer_schema;
  }
  async updateSchema(businessId: string, fields: ISchemaField[]): Promise<ISchemaField[]> {
    const business = await Business.findByPk(businessId);
    if (!business) {
      throw new NotFoundError('Business not found');
    }
    this.validateSchemaFields(fields);
    await business.update({ customer_schema: fields });
    return business.customer_schema;
  }
  private validateSchemaFields(fields: ISchemaField[], parentPath: string = ''): void {
    const fieldNames = new Set<string>();
    for (const field of fields) {
      const fieldPath = parentPath ? `${parentPath}.${field.field_name}` : field.field_name;
      if (fieldNames.has(field.field_name)) {
        throw new ValidationError(`Duplicate field name: "${fieldPath}"`);
      }
      fieldNames.add(field.field_name);
      if (!/^[a-z][a-z0-9_]*$/.test(field.field_name)) {
        throw new ValidationError(
          `Invalid field name "${fieldPath}". Use lowercase letters, numbers, and underscores only. Must start with a letter.`
        );
      }
      if (field.field_type === FieldType.GROUP) {
        if (!field.sub_fields || field.sub_fields.length === 0) {
          throw new ValidationError(`Group field "${fieldPath}" must have at least one sub_field`);
        }
        this.validateSchemaFields(field.sub_fields, fieldPath);
      }
      if (field.field_type !== FieldType.GROUP && field.sub_fields && field.sub_fields.length > 0) {
        throw new ValidationError(`Non-group field "${fieldPath}" should not have sub_fields`);
      }
    }
  }
}
export default new SchemaService();