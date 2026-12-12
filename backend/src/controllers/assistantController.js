
import { z } from "zod";

import asyncHandler from "../utils/asyncHandler.js";

import {
    runAgent
} from "../services/agentService.js";

const chatSchema = z.object({

    message: z.string()
        .trim()
        .min(1)
        .max(2000),

    history: z.array(
        z.object({
            role: z.enum(["user", "assistant"]),

            content: z.string()
                .min(1)
                .max(4000)
        }).strict()
    ).max(10).optional()

}).strict();

export const chat = asyncHandler(
    async (req, res) => {

        const result = chatSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid chat request",
                errors: result.error.issues
            });
        }

        const { message, history = [] } = result.data;

        // Client history is untrusted conversational context.
        // Do not allow it to inject system or tool messages.
        const safeHistory = history.map(item => ({
            role: item.role,
            content: item.content
        }));

        const response = await runAgent(
            message,
            req.user,
            safeHistory
        );

        res.json({
            success: true,
            data: response
        });
    }
);
