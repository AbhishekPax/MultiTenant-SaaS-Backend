import { Router } from 'express';
import { createSchema, getSchema, updateSchema } from '../controllers/schema.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { createSchemaValidation } from '../validators/schema.validator';
const router = Router();
/**
 * @swagger
 * tags:
 *   name: Schema
 *   description: Dynamic customer schema management (business only)
 */
/**
 * @swagger
 * /api/v1/schema:
 *   post:
 *     summary: Create customer schema for your business
 *     tags: [Schema]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fields
 *             properties:
 *               fields:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     field_name:
 *                       type: string
 *                       example: "customer_name"
 *                     field_type:
 *                       type: string
 *                       enum: [text, number, phone, email, pincode, group]
 *                       example: "text"
 *                     is_required:
 *                       type: boolean
 *                       example: true
 *                     is_array:
 *                       type: boolean
 *                       example: false
 *                     sub_fields:
 *                       type: array
 *                       items:
 *                         type: object
 *                       description: Only for group type fields
 *     responses:
 *       201:
 *         description: Schema created
 *       400:
 *         description: Schema already exists
 *       401:
 *         description: Not authenticated
 */
router.post(
  '/',
  authenticate,                         
  authorize('business'),                
  validate(createSchemaValidation),     
  createSchema                          
);
/**
 * @swagger
 * /api/v1/schema:
 *   get:
 *     summary: Get your business's customer schema
 *     tags: [Schema]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Schema retrieved
 *       401:
 *         description: Not authenticated
 */
router.get(
  '/',
  authenticate,
  authorize('business'),
  getSchema
);
/**
 * @swagger
 * /api/v1/schema:
 *   put:
 *     summary: Update your business's customer schema
 *     tags: [Schema]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fields
 *             properties:
 *               fields:
 *                 type: array
 *                 items:
 *                   type: object
 *     responses:
 *       200:
 *         description: Schema updated
 *       401:
 *         description: Not authenticated
 */
router.put(
  '/',
  authenticate,
  authorize('business'),
  validate(createSchemaValidation),
  updateSchema
);
export default router;