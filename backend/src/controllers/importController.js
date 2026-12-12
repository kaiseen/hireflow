
import asyncHandler from "../utils/asyncHandler.js";

import {
    importCandidatesFromCSV
} from "../services/csvImportService.js";

export const importCandidates = asyncHandler(
    async (req, res) => {

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a CSV file"
            });
        }

        const report = await importCandidatesFromCSV(
            req.file.buffer
        );

        res.status(200).json({
            success: true,
            message: "CSV processing completed",
            data: report
        });
    }
);
