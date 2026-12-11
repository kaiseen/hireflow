
import Candidate from "../models/Candidate.js";
import asyncHandler from "../utils/asyncHandler.js";

import {
    validateJobReference,
    changeCandidateStage
} from "../services/candidateService.js";

import { stages } from "../validators/candidateValidator.js";

const escapeRegex = (value) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// CREATE CANDIDATE
export const createCandidate = asyncHandler(
    async (req, res) => {
        await validateJobReference(req.body.currentJob);

        const candidate = await Candidate.create(req.body);

        res.status(201).json({
            success: true,
            message: "Candidate created successfully",
            data: candidate
        });
    }
);

// GET ALL CANDIDATES
export const getCandidates = asyncHandler(
    async (req, res) => {
        const {
            search,
            stage,
            skill,
            job,
            page = "1",
            limit = "10"
        } = req.query;

        const filter = {};

        if (typeof search === "string" && search.trim()) {
            const keyword = escapeRegex(
                search.trim().slice(0, 100)
            );

            filter.$or = [
                { name: { $regex: keyword, $options: "i" } },
                { email: { $regex: keyword, $options: "i" } }
            ];
        }

        if (stage) {
            if (!stages.includes(stage)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid hiring stage"
                });
            }

            filter.stage = stage;
        }

        if (typeof skill === "string" && skill.trim()) {
            filter.skills = {
                $regex: `^${escapeRegex(skill.trim().slice(0, 80))}$`,
                $options: "i"
            };
        }

        if (job) {
            if (
                typeof job !== "string" ||
                !/^[a-fA-F0-9]{24}$/.test(job)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid job ID"
                });
            }

            filter.currentJob = job;
        }

        const pageNumber = Math.min(
            10000,
            Math.max(1, parseInt(page, 10) || 1)
        );

        const pageLimit = Math.min(
            100,
            Math.max(1, parseInt(limit, 10) || 10)
        );

        const skip = (pageNumber - 1) * pageLimit;

        const [candidates, total] = await Promise.all([
            Candidate.find(filter)
                .populate("currentJob", "title department")
                .sort({ createdAt: -1, _id: -1 })
                .skip(skip)
                .limit(pageLimit),

            Candidate.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            data: candidates,
            pagination: {
                total,
                page: pageNumber,
                limit: pageLimit,
                totalPages: Math.ceil(total / pageLimit)
            }
        });
    }
);

// GET SINGLE CANDIDATE
export const getCandidateById = asyncHandler(
    async (req, res) => {
        const candidate = await Candidate.findById(
            req.params.id
        ).populate("currentJob", "title department");

        if (!candidate) {
            return res.status(404).json({
                success: false,
                message: "Candidate not found"
            });
        }

        res.json({
            success: true,
            data: candidate
        });
    }
);

// UPDATE CANDIDATE
export const updateCandidate = asyncHandler(
    async (req, res) => {
        await validateJobReference(req.body.currentJob);

        const candidate = await Candidate.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            {
                new: true,
                runValidators: true
            }
        );

        if (!candidate) {
            return res.status(404).json({
                success: false,
                message: "Candidate not found"
            });
        }

        res.json({
            success: true,
            message: "Candidate updated successfully",
            data: candidate
        });
    }
);

// UPDATE HIRING STAGE
export const updateCandidateStage = asyncHandler(
    async (req, res) => {
        const candidate = await changeCandidateStage(
            req.params.id,
            req.body.stage
        );

        res.json({
            success: true,
            message: "Hiring stage updated",
            data: candidate
        });
    }
);

// DELETE CANDIDATE
export const deleteCandidate = asyncHandler(
    async (req, res) => {
        const candidate = await Candidate.findByIdAndDelete(
            req.params.id
        );

        if (!candidate) {
            return res.status(404).json({
                success: false,
                message: "Candidate not found"
            });
        }

        res.json({
            success: true,
            message: "Candidate deleted successfully"
        });
    }
);
