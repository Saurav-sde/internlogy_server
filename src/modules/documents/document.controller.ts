import type { Request, Response } from "express";
import * as documentService from "./document.service.js";
import type { RevokeDocumentInput } from "./document.types.js";
import { ApiError } from "../../utils/ApiError.js";
import { sendResponse } from "../../utils/ApiResponse.js";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const parseId = (value: unknown, label: string): number => {
    const id = Number(value);
    if (!Number.isInteger(id) || id <= 0)
        throw new ApiError(400, `invalid or missing ${label}`);
    return id;
};


export const getMyDocuments = async (req: Request, res: Response) => {
    const docs = await documentService.getMyDocuments(req.user!.id);
    return sendResponse(res, 200, docs, "documents fetched successfully");
};


export const downloadDocument = async (req: Request, res: Response) => {
    const documentId = parseId(req.params.documentId, "document id");
    const result = await documentService.getDownloadUrl(documentId, req.user!.id);
    return sendResponse(res, 200, result, "download url generated successfully");
};


export const verifyDocument = async (req: Request, res: Response) => {
    const certId = String(req.params.certId ?? "");
    if (!UUID_REGEX.test(certId))   // prisma throws on a non-uuid value for a @db.Uuid column
        throw new ApiError(404, "document not found");

    const result = await documentService.verifyDocument(certId);
    return sendResponse(res, 200, result, "document verified successfully");
};


export const getEnrollmentDocuments = async (req: Request, res: Response) => {
    const enrollmentId = parseId(req.params.enrollmentId, "enrollment id");
    const docs = await documentService.getEnrollmentDocuments(enrollmentId);
    return sendResponse(res, 200, docs, "documents fetched successfully");
};


export const issueCertificate = async (req: Request, res: Response) => {
    const enrollmentId = parseId(req.params.enrollmentId, "enrollment id");
    const doc = await documentService.issueCertificate(enrollmentId);
    return sendResponse(res, 202, doc, "certificate generation queued");
};


export const regenerateDocument = async (req: Request, res: Response) => {
    const documentId = parseId(req.params.documentId, "document id");
    const doc = await documentService.regenerateDocument(documentId);
    return sendResponse(res, 202, doc, "document regeneration queued");
};


export const revokeDocument = async (req: Request, res: Response) => {
    const documentId = parseId(req.params.documentId, "document id");
    const { reason } = (req.body ?? {}) as RevokeDocumentInput;

    if (!reason || typeof reason !== "string" || !reason.trim())
        throw new ApiError(400, "revoke reason is required");

    const doc = await documentService.revokeDocument(documentId, reason.trim());
    return sendResponse(res, 200, doc, "document revoked successfully");
};
