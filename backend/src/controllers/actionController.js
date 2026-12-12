
import ActionRequest from "../models/ActionRequest.js";

import asyncHandler from "../utils/asyncHandler.js";

import {
    resolveAction
} from "../services/actionService.js";

export const listActions = asyncHandler(
    async (req, res) => {

        const actions = await ActionRequest.find({
            requestedBy: req.user._id
        })
            .sort({ createdAt: -1 })
            .limit(100)
            .lean();

        res.json({
            success: true,
            data: actions
        });
    }
);

export const approveAction = asyncHandler(
    async (req, res) => {

        const result = await resolveAction(
            req.params.id,
            "approve",
            req.user
        );

        const approved =
            result.action.status === "approved";

        res.status(approved ? 200 : 409).json({
            success: approved,
            message: result.message,
            data: result.action
        });
    }
);

export const rejectAction = asyncHandler(
    async (req, res) => {

        const result = await resolveAction(
            req.params.id,
            "reject",
            req.user
        );

        const rejected =
            result.action.status === "rejected";

        res.status(rejected ? 200 : 409).json({
            success: rejected,
            message: result.message,
            data: result.action
        });
    }
);
