import express from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { authorizeMiddleware } from "../../middlewares/authorize.middleware.js";
import { Role } from "../../generated/prisma/enums.js";
import {
    downloadDocument,
    getEnrollmentDocuments,
    getMyDocuments,
    issueCertificate,
    regenerateDocument,
    revokeDocument,
    verifyDocument,
} from "./document.controller.js";

const documentRouter = express.Router();
const adminOnly = [authMiddleware, authorizeMiddleware(Role.ADMIN)];

// public (QR code target)
documentRouter.get("/verify/:certId", verifyDocument);

// user
documentRouter.get("/me", authMiddleware, getMyDocuments);
documentRouter.get("/:documentId/download", authMiddleware, downloadDocument);

// admin
documentRouter.get("/enrollments/:enrollmentId", ...adminOnly, getEnrollmentDocuments);
documentRouter.post("/enrollments/:enrollmentId/certificate", ...adminOnly, issueCertificate);
documentRouter.post("/:documentId/regenerate", ...adminOnly, regenerateDocument);
documentRouter.patch("/:documentId/revoke", ...adminOnly, revokeDocument);

export default documentRouter;
