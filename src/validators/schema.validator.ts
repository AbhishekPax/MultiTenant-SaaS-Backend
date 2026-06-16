import { body } from 'express-validator';
import { FieldType } from '../types';
export const createSchemaValidation = [
  body('fields')
    .isArray({ min: 1 })
    .withMessage('Fields must be a non-empty array'),
  body('fields.*.field_name')
    .trim()
    .notEmpty()
    .withMessage('Each field must have a field_name')
    .isString()
    .withMessage('field_name must be a string'),
  body('fields.*.field_type')
    .notEmpty()
    .withMessage('Each field must have a field_type')
    .isIn(Object.values(FieldType))  
    .withMessage(`field_type must be one of: ${Object.values(FieldType).join(', ')}`),
  body('fields.*.is_required')
    .isBoolean()
    .withMessage('is_required must be a boolean (true or false)'),
  body('fields.*.is_array')
    .isBoolean()
    .withMessage('is_array must be a boolean (true or false)'),
];