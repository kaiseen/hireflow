
import path from "node:path";
import crypto from "node:crypto";

import Document from "../models/Document.js";

import {
    extractText
} from "./textExtractionService.js";

import {
    chunkText
} from "./chunkingService.js";

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

export const createDocument = async (
    file,
    title,
    userId
) => {

    const fileType = path.extname(
        file.originalname
    ).slice(1).toLowerCase();

    const contentHash = crypto
        .createHash("sha256")
        .update(file.buffer)
        .digest("hex");

    const existing = await Document.exists({
        contentHash
    });

    if (existing) {
        throw createError(
            "This document has already been uploaded",
            409
        );
    }

    let pages;

    try {

        pages = await extractText(
            file.buffer,
            fileType
        );

    } catch {

        throw createError(
            "Unable to extract text from this document",
            422
        );
    }

    const totalCharacters = pages.reduce(
        (total, page) => total + page.text.length,
        0
    );

    if (totalCharacters > 500000) {
        throw createError(
            "Document contains too much extracted text",
            413
        );
    }

    const chunks = chunkText(pages);

    if (!chunks.length) {
        throw createError(
            "No readable text found in the document",
            422
        );
    }

    try {

        const document = await Document.create({

            title:
                title?.trim() ||
                path.basename(
                    file.originalname,
                    path.extname(file.originalname)
                ).slice(0, 200),

            originalName: file.originalname,
            fileType,
            fileSize: file.size,
            contentHash,
            chunks,
            uploadedBy: userId
        });

        return {
            _id: document._id,
            title: document.title,
            fileType: document.fileType,
            chunkCount: chunks.length,
            createdAt: document.createdAt
        };

    } catch (error) {

        if (error.code === 11000) {
            throw createError(
                "This document has already been uploaded",
                409
            );
        }

        throw error;
    }
};

export const getDocuments = async () => {

    return Document.aggregate([
        {
            $sort: { createdAt: -1 }
        },
        {
            $limit: 100
        },
        {
            $project: {
                title: 1,
                originalName: 1,
                fileType: 1,
                fileSize: 1,
                createdAt: 1,

                chunkCount: {
                    $size: "$chunks"
                }
            }
        }
    ]);
};

export const deleteDocument = async (id) => {

    const document =
        await Document.findByIdAndDelete(id);

    if (!document) {
        throw createError(
            "Document not found",
            404
        );
    }

    return {
        message: "Document deleted successfully"
    };
};
