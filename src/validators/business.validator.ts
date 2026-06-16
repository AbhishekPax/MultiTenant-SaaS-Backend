import { body } from 'express-validator';
export const registerBusinessValidation = [
  body('business_name')
    .trim()                                    
    .notEmpty()                                
    .withMessage('Business name is required')  
    .isLength({ min: 2, max: 255 })            
    .withMessage('Business name must be between 2 and 255 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()                                 
    .withMessage('Must be a valid email address')
    .normalizeEmail(),                         
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 8 })                      
    .withMessage('Password must be at least 8 characters long'),
];
export const loginBusinessValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Must be a valid email address'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];