
import express from "express";

import AuditLog from "../models/AuditLog.js";

import asyncHandler from "../utils/asyncHandler.js";

import {
    protect
} from "../middleware/authMiddleware.js";

import {
    authorize
} from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get(
    "/",

    protect,

    authorize("admin"),

    asyncHandler(async (req, res) => {

        const logs = await AuditLog.find()
            .populate("performedBy", "name role")
            .sort({ createdAt: -1 })
            .limit(100)
            .lean();

        res.json({
            success: true,
            data: logs
        });
    })
);

export default router;
