import express from 'express'
import { createEnrollment, getAllEnrollments, getEnrollment, updateAllDetailsOfEnrollment, updateCertificateGenerationOfEnrollment, updateEnrollmentStatus, updateProgramProgressOfEnrollment } from './enrollment.controller.js';
import { validateMiddleware } from '../../middlewares/validate.middleware.js';
import { CreateEnrollmentRequestSchema, UpdateCertificateGenerationOfEnrollmentRequestSchema, UpdateEnrollmentRequestSchema, UpdateEnrollmentStatusRequestSchema, UpdateProgramProgressOfEnrollmentRequestSchema } from './enrollment.validation.js';
import { authorizeMiddleware } from '../../middlewares/authorize.middleware.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';



const enrollmentRouter = express.Router();

// auth runs before validation, so unauthenticated requests get 401 instead of a validation error
const adminOnly = [authMiddleware, authorizeMiddleware('ADMIN')];


enrollmentRouter.get('/', ...adminOnly, getAllEnrollments);
enrollmentRouter.get('/:enrollmentId', authMiddleware, getEnrollment); // service only returns the caller's own enrollment

// Students enroll by paying (payment webhook creates the enrollment).
// This route is for admins to enroll someone manually (e.g. free / scholarship seats).
enrollmentRouter.post('/', ...adminOnly, validateMiddleware(CreateEnrollmentRequestSchema), createEnrollment);

enrollmentRouter.patch('/:enrollmentId', ...adminOnly, validateMiddleware(UpdateEnrollmentRequestSchema), updateAllDetailsOfEnrollment);

enrollmentRouter.patch('/:enrollmentId/certificate', ...adminOnly, validateMiddleware(UpdateCertificateGenerationOfEnrollmentRequestSchema), updateCertificateGenerationOfEnrollment);

enrollmentRouter.patch('/:enrollmentId/progress', ...adminOnly, validateMiddleware(UpdateProgramProgressOfEnrollmentRequestSchema), updateProgramProgressOfEnrollment);

enrollmentRouter.patch('/:enrollmentId/status', ...adminOnly, validateMiddleware(UpdateEnrollmentStatusRequestSchema), updateEnrollmentStatus);


export default enrollmentRouter;


/*
    /api/v1/students/:studentId/enrolls :- get all enrollments done by a student
*/
