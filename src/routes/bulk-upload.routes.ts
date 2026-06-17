import { Router } from 'express';
import { uploadFile, getUploadStatus, downloadErrorReport, getAllUploads } from '../controllers/bulk-upload.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import upload from '../config/multer.config';
const router = Router();
/**
 * @swagger
 * tags:
 *   name: Bulk Upload
 *   description: Bulk customer upload via Excel (business only)
 */
/**
 * @swagger
 * /api/v1/bulk-upload:
 *   post:
 *     summary: Upload an Excel file with customer data
 *     tags: [Bulk Upload]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: Excel file (.xlsx or .xls)
 *     responses:
 *       202:
 *         description: Upload initiated — processing in background
 *       400:
 *         description: No file or invalid file type
 *       401:
 *         description: Not authenticated
 */
router.post(
  '/',
  authenticate,                
  authorize('business'),       
  upload.single('file'),       
  uploadFile                   
);
/**
 * @swagger
 * /api/v1/bulk-upload:
 *   get:
 *     summary: List all uploads for the authenticated business
 *     tags: [Bulk Upload]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of uploads
 */
router.get(
  '/',
  authenticate,
  authorize('business'),
  getAllUploads
);
/**
 * @swagger
 * /api/v1/bulk-upload/{id}/status:
 *   get:
 *     summary: Check the progress of a specific upload
 *     tags: [Bulk Upload]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: The upload ID
 *     responses:
 *       200:
 *         description: Upload status with progress
 *       404:
 *         description: Upload not found
 */
router.get(
  '/:id/status',
  authenticate,
  authorize('business'),
  getUploadStatus
);
/**
 * @swagger
 * /api/v1/bulk-upload/{id}/errors:
 *   get:
 *     summary: Download the error report Excel for a completed upload
 *     tags: [Bulk Upload]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Error report Excel file download
 *       404:
 *         description: No error report available
 */
router.get(
  '/:id/errors',
  authenticate,
  authorize('business'),
  downloadErrorReport
);
export default router;