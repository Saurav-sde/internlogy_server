import type { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError.js";
import prisma from "../config/prisma.js";


export const verifyProgramEnrollment = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const userId = req.user!.id;
    const programId = Number(req.params.programId);

    if (!Number.isInteger(programId) || programId <= 0) {
        throw new ApiError(400, "Invalid program ID");
    }

    const enrollment = await prisma.enrollment.findUnique({
        where: {
            userId_programId: {
                userId,
                programId,
            },
        },
        select: {
            id: true,
            isActive: true,
            programStatus: true,
        },
    });

    if (!enrollment || !enrollment.isActive || enrollment.programStatus !== "ACTIVE" ) {
        throw new ApiError(
            403,
            "You are not authorized to access this program"
        );
    }

    next();
};


export const verifyModuleEnrollment = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const userId = req.user!.id;
    const moduleId = Number(req.params.moduleId);

    if (!Number.isInteger(moduleId) || moduleId <= 0) {
        throw new ApiError(400, "Invalid module ID");
    }

    const module = await prisma.module.findUnique({
        where: {
            id: moduleId,
        },
        select: {
            programId: true,
        },
    });

    if (!module) {
        throw new ApiError(404, "Module not found");
    }

    const enrollment = await prisma.enrollment.findUnique({
        where: {
            userId_programId: {
                userId,
                programId: module.programId,
            },
        },
        select: {
            isActive: true,
            programStatus: true,
        },
    });

    if (
        !enrollment ||
        !enrollment.isActive ||
        enrollment.programStatus !== 'ACTIVE'
    ) {
        throw new ApiError(403, "You are not enrolled in this program");
    }

    next();
};