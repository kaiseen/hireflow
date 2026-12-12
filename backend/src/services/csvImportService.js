
import { parse } from "csv-parse/sync";

import Candidate from "../models/Candidate.js";

import {
    cleanCandidateRow,
    normalizeHeader
} from "./dataCleaningService.js";

import {
    createCandidateSchema
} from "../validators/candidateValidator.js";

export const importCandidatesFromCSV = async (buffer) => {

    let records;

    try {
        records = parse(buffer, {
            bom: true,

            columns: headers => {
                const normalized = headers.map(normalizeHeader);

                if (
                    new Set(normalized).size !== normalized.length
                ) {
                    throw new Error("Duplicate CSV headers");
                }

                const hasName = normalized.some(header =>
                    ["name", "fullname", "candidatename"]
                        .includes(header)
                );

                const hasEmail = normalized.some(header =>
                    ["email", "emailaddress", "candidateemail"]
                        .includes(header)
                );

                if (!hasName || !hasEmail) {
                    throw new Error(
                        "CSV must contain name and email columns"
                    );
                }

                return normalized;
            },

            skip_empty_lines: true,
            trim: true,
            max_record_size: 20000,
            to: 1001
        });

    } catch (error) {

        const invalidFile = new Error(
            `Invalid CSV: ${error.message}`
        );

        invalidFile.statusCode = 400;

        throw invalidFile;
    }

    if (records.length === 0 || records.length > 1000) {
        const error = new Error(
            "CSV must contain between 1 and 1000 data rows"
        );

        error.statusCode = 400;
        throw error;
    }

    const report = {
        totalRows: records.length,
        imported: 0,
        duplicates: 0,
        rejected: 0,
        errors: []
    };

    const validCandidates = [];
    const seenEmails = new Set();

    // Step 1: Clean and validate rows
    for (let index = 0; index < records.length; index++) {

        const raw = records[index];

        // Data record number, excluding the header
        const rowNumber = index + 1;

        try {

            const cleaned = cleanCandidateRow(raw);

            const result =
                createCandidateSchema.safeParse(cleaned);

            if (!result.success) {

                report.rejected++;

                report.errors.push({
                    row: rowNumber,
                    type: "validation",
                    message: result.error.issues
                        .map(issue =>
                            `${issue.path.join(".")}: ${issue.message}`
                        )
                        .join("; ")
                });

                continue;
            }

            const candidate = result.data;

            // Duplicate within uploaded file
            if (seenEmails.has(candidate.email)) {

                report.duplicates++;

                report.errors.push({
                    row: rowNumber,
                    type: "duplicate",
                    message: "Duplicate email within CSV"
                });

                continue;
            }

            seenEmails.add(candidate.email);

            validCandidates.push({
                row: rowNumber,
                candidate
            });

        } catch (error) {

            report.rejected++;

            report.errors.push({
                row: rowNumber,
                type: "validation",
                message: error.message
            });
        }
    }

    // Step 2: Check existing database records
    const emails = validCandidates.map(
        item => item.candidate.email
    );

    const existingCandidates = await Candidate.find({
        email: { $in: emails }
    }).select("email").lean();

    const existingEmails = new Set(
        existingCandidates.map(item =>
            item.email.toLowerCase()
        )
    );

    // Step 3: Insert valid, non-duplicate records
    for (const item of validCandidates) {

        if (existingEmails.has(item.candidate.email)) {

            report.duplicates++;

            report.errors.push({
                row: item.row,
                type: "duplicate",
                message: "Candidate already exists in database"
            });

            continue;
        }

        try {

            await Candidate.create(item.candidate);

            report.imported++;

        } catch (error) {

            // Handle concurrent duplicate insertion
            if (error.code === 11000) {

                report.duplicates++;

                report.errors.push({
                    row: item.row,
                    type: "duplicate",
                    message: "Candidate email already exists"
                });

            } else if (error.name === "ValidationError") {

                report.rejected++;

                report.errors.push({
                    row: item.row,
                    type: "validation",
                    message: "Database validation failed"
                });

            } else {

                // Do not misreport infrastructure errors
                // as invalid candidate data
                throw error;
            }
        }
    }

    report.errors.sort((a, b) => a.row - b.row);

    return report;
};
