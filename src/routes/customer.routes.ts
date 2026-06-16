import { Router } from 'express';
import { registerCustomer, loginCustomer, getProfile, getCustomersForBusiness } from '../controllers/customer.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { registerCustomerValidation, loginCustomerValidation } from '../validators/customer.validator';
const router = Router();
/**
 * @swagger
 * tags:
 *   name: Customer
 *   description: Customer operations (register, login, profile)
 */
/**
 * @swagger
 * /api/v1/customer/register:
 *   post:
 *     summary: Register a new customer under a specific tenant
 *     tags: [Customer]
 *     parameters:
 *       - in: header
 *         name: x-tenant-name
 *         required: true
 *         schema:
 *           type: string
 *           example: acme-logistics
 *         description: The business tenant name (e.g., "acme-logistics")
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - profile_data
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "customer@example.com"
 *               password:
 *                 type: string
 *                 example: "customerPass123"
 *               profile_data:
 *                 type: object
 *                 description: Dynamic data matching the tenant's schema
 *                 example:
 *                   customer_name: "John Doe"
 *                   age: 30
 *     responses:
 *       201:
 *         description: Customer registered
 *       400:
 *         description: Missing tenant ID or schema not defined
 *       422:
 *         description: Profile data validation failed
 */
router.post(
  '/register',
  validate(registerCustomerValidation),
  registerCustomer
);
/**
 * @swagger
 * /api/v1/customer/login:
 *   post:
 *     summary: Log in as a customer
 *     tags: [Customer]
 *     parameters:
 *       - in: header
 *         name: x-tenant-name
 *         required: true
 *         schema:
 *           type: string
 *           example: acme-logistics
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
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials
 */
router.post(
  '/login',
  validate(loginCustomerValidation),
  loginCustomer
);
/**
 * @swagger
 * /api/v1/customer/profile:
 *   get:
 *     summary: Get the authenticated customer's profile
 *     tags: [Customer]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved
 *       401:
 *         description: Not authenticated
 */
router.get(
  '/profile',
  authenticate,             
  authorize('customer'),    
  getProfile
);
/**
 * @swagger
 * /api/v1/customer:
 *   get:
 *     summary: Retrieve list of customers (business only)
 *     description: Fetches all customers for the authenticated business with pagination, or a single customer if customer_id filter is passed.
 *     tags: [Customer]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: customer_id
 *         required: false
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Optional customer ID to filter by.
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number to retrieve.
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of records per page.
 *     responses:
 *       200:
 *         description: Customers retrieved successfully
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not authorized (only businesses can access this endpoint)
 *       404:
 *         description: Customer not found
 */
router.get(
  '/',
  authenticate,             
  authorize('business'),    
  getCustomersForBusiness   
);
export default router;