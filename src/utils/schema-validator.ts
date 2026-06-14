import { ISchemaField, FieldType } from '../types';
export const validateProfileData = (
  schema: ISchemaField[],
  data: Record<string, unknown>,
  parentPath: string = ''  
): Record<string, string[]> => {
  const errors: Record<string, string[]> = {};
  for (const field of schema) {
    const fieldPath = parentPath ? `${parentPath}.${field.field_name}` : field.field_name;
    const value = data[field.field_name];
    if (field.is_required && (value === undefined || value === null || value === '')) {
      if (!errors[fieldPath]) errors[fieldPath] = [];
      errors[fieldPath].push(`${field.field_name} is required`);
      continue;  
    }
    if (value === undefined || value === null) {
      continue;
    }
    if (field.is_array) {
      if (!Array.isArray(value)) {
        if (!errors[fieldPath]) errors[fieldPath] = [];
        errors[fieldPath].push(`${field.field_name} must be an array`);
        continue;
      }
      if (field.is_required && value.length === 0) {
        if (!errors[fieldPath]) errors[fieldPath] = [];
        errors[fieldPath].push(`${field.field_name} must have at least 1 entry`);
        continue;
      }
      for (let i = 0; i < value.length; i++) {
        const itemPath = `${fieldPath}[${i}]`;  
        const itemErrors = validateSingleValue(field, value[i], itemPath);
        Object.assign(errors, itemErrors);
      }
      continue;
    }
    const fieldErrors = validateSingleValue(field, value, fieldPath);
    Object.assign(errors, fieldErrors);
  }
  return errors;
};
const validateSingleValue = (
  field: ISchemaField,
  value: unknown,
  fieldPath: string
): Record<string, string[]> => {
  const errors: Record<string, string[]> = {};
  switch (field.field_type) {
    case FieldType.TEXT: {
      if (typeof value !== 'string') {
        errors[fieldPath] = [`${field.field_name} must be a text string`];
        break;
      }
      if (field.min_length && value.length < field.min_length) {
        if (!errors[fieldPath]) errors[fieldPath] = [];
        errors[fieldPath].push(`${field.field_name} must be at least ${field.min_length} characters`);
      }
      if (field.max_length && value.length > field.max_length) {
        if (!errors[fieldPath]) errors[fieldPath] = [];
        errors[fieldPath].push(`${field.field_name} must be at most ${field.max_length} characters`);
      }
      if (field.regex_pattern) {
        const regex = new RegExp(field.regex_pattern);
        if (!regex.test(value)) {
          if (!errors[fieldPath]) errors[fieldPath] = [];
          errors[fieldPath].push(`${field.field_name} does not match the required pattern`);
        }
      }
      break;
    }
    case FieldType.NUMBER: {
      const numValue = typeof value === 'string' ? Number(value) : value;
      if (typeof numValue !== 'number' || isNaN(numValue)) {
        errors[fieldPath] = [`${field.field_name} must be a valid number`];
      }
      break;
    }
    case FieldType.PHONE: {
      const phoneStr = String(value);
      if (!/^\d{10}$/.test(phoneStr)) {
        errors[fieldPath] = [`${field.field_name} must be a valid 10-digit phone number`];
      }
      break;
    }
    case FieldType.EMAIL: {
      if (typeof value !== 'string') {
        errors[fieldPath] = [`${field.field_name} must be a string`];
        break;
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        errors[fieldPath] = [`${field.field_name} must be a valid email address`];
      }
      break;
    }
    case FieldType.PINCODE: {
      const pincodeStr = String(value);
      const expectedLength = field.min_length || 6;
      const pincodeRegex = new RegExp(`^\\d{${expectedLength}}$`);
      if (!pincodeRegex.test(pincodeStr)) {
        errors[fieldPath] = [`${field.field_name} must be exactly ${expectedLength} digits`];
      }
      break;
    }
    case FieldType.GROUP: {
      if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        errors[fieldPath] = [`${field.field_name} must be an object`];
        break;
      }
      if (field.sub_fields && field.sub_fields.length > 0) {
        const groupErrors = validateProfileData(
          field.sub_fields,                      
          value as Record<string, unknown>,       
          fieldPath                               
        );
        Object.assign(errors, groupErrors);
      }
      break;
    }
    default: {
      errors[fieldPath] = [`Unknown field type: ${field.field_type}`];
    }
  }
  return errors;
};