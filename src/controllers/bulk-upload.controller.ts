import { Response, NextFunction } from 'express';
import bulkUploadService from '../services/bulk-upload.service';
import { IAuthRequest } from '../types';
import { sendResponse } from '../utils/helpers';
import { BadRequestError } from '../utils/errors';
export const uploadFile = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        if (!req.file) {
            throw new BadRequestError('No file uploaded. Please attach an Excel file.');
        }
        const businessId = req.user!.id;
        const result = await bulkUploadService.initiateUpload(
            businessId,
            req.file.path,
            req.file.originalname
        );
        sendResponse(res, 202, 'File upload initiated', result);
    } catch (error) {
        next(error);
    }
};
export const getUploadStatus = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const uploadId = req.params.id as string;
        const businessId = req.user!.id;
        const result = await bulkUploadService.getUploadStatus(uploadId, businessId);
        sendResponse(res, 200, 'Upload status retrieved', result);
    } catch (error) {
        next(error);
    }
};
export const downloadErrorReport = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const uploadId = req.params.id as string;
        const businessId = req.user!.id;
        const filePath = await bulkUploadService.getErrorFilePath(uploadId, businessId);
        res.download(filePath, `error_report_${uploadId}.xlsx`, (err) => {
            if (err) {
                next(err);
            }
        });
    } catch (error) {
        next(error);
    }
};
export const getAllUploads = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const businessId = req.user!.id;
        const result = await bulkUploadService.getAllUploads(businessId);
        sendResponse(res, 200, 'Uploads retrieved', result);
    } catch (error) {
        next(error);
    }
};