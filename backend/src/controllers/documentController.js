
import mongoose from "mongoose";
import { z } from "zod";

import asyncHandler from "../utils/asyncHandler.js";

import {
    createDocument,
    getDocuments,
    deleteDocument
} from "../services/documentService.js";

export const upload = asyncHandler(
    async (req, res) => {

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a document"
            });
        }

        const validation = z.object({
            title: z.string()
                .trim()
                .max(200)
                .optional()
        }).safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid document title"
            });
        }

        const document = await createDocument(
            req.file,
            validation.data.title,
            req.user._id
        );

        res.status(201).json({
            success: true,
            data: document
        });
    }
);

export const list = asyncHandler(
    async (req, res) => {

        const documents = await getDocuments();

        res.json({
            success: true,
            data: documents
        });
    }
);

export const remove = asyncHandler(
    async (req, res) => {

        if (
            !mongoose.isValidObjectId(req.params.id)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid document ID"
            });
        }

        const result = await deleteDocument(
            req.params.id
        );

        res.json({
            success: true,
            ...result
        });
    }
);
