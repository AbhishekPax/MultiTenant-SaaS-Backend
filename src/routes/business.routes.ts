import { Router } from 'express';
import { registerBusiness, loginBusiness } from '../controllers/business.controller';
import { validate } from '../middlewares/validate.middleware';
import { registerBusinessValidation, loginBusinessValidation } from '../validators/business.validator';
const router = Router();
/**
 * @swagger
 * tags:
 *   name: Business
 *   description: Business (tenant) registration and authentication
 */
/**
 * @swagger
 * /api/v1/business/register:
 *   post:
 *     summary: Register a new business (tenant)
 *     tags: [Business]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - business_name
 *               - email
 *               - password
 *             properties:
 *               business_name:
 *                 type: string
 *                 example: "Acme Logistics"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "admin@acme.com"
 *               password:
 *                 type: string
 *                 minLength: 8
 *                 example: "securePassword123"
 *     responses:
 *       201:
 *         description: Business registered successfully
 *       409:
 *         description: Business with this email already exists
 *       422:
 *         description: Validation error
 */
router.post(
  '/register',
  validate(registerBusinessValidation),  
  registerBusiness                        
);
/**
 * @swagger
 * /api/v1/business/login:
 *   post:
 *     summary: Log in as a business
 *     tags: [Business]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "admin@acme.com"
 *               password:
 *                 type: string
 *                 example: "securePassword123"
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid email or password
 */
router.post(
  '/login',
  validate(loginBusinessValidation),
  loginBusiness
);
export default router;