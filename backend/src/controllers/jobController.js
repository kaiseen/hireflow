
import Job from "../models/Job.js";
import Candidate from "../models/Candidate.js";
import asyncHandler from "../utils/asyncHandler.js";

// CREATE JOB
export const createJob = asyncHandler(
    async (req, res) => {
        const job = await Job.create(req.body);

        res.status(201).json({
            success: true,
            message: "Job created successfully",
            data: job
        });
    }
);

// GET ALL JOBS
export const getJobs = asyncHandler(
    async (req, res) => {
        const filter = {};

        if (req.query.status) {
            if (!["Open", "Closed", "On Hold"]
                .includes(req.query.status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid job status"
                });
            }

            filter.status = req.query.status;
        }

        const jobs = await Job.find(filter)
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: jobs.length,
            data: jobs
        });
    }
);

// GET SINGLE JOB
export const getJobById = asyncHandler(
    async (req, res) => {
        const job = await Job.findById(req.params.id);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found"
            });
        }

        res.json({
            success: true,
            data: job
        });
    }
);

// UPDATE JOB
export const updateJob = asyncHandler(
    async (req, res) => {
        const job = await Job.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            {
                new: true,
                runValidators: true
            }
        );

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found"
            });
        }

        res.json({
            success: true,
            message: "Job updated successfully",
            data: job
        });
    }
);

// DELETE JOB
export const deleteJob = asyncHandler(
    async (req, res) => {
        const hasCandidates = await Candidate.exists({
            currentJob: req.params.id
        });

        if (hasCandidates) {
            return res.status(409).json({
                success: false,
                message:
                    "Cannot delete a job with assigned candidates"
            });
        }

        const job = await Job.findByIdAndDelete(
            req.params.id
        );

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found"
            });
        }

        res.json({
            success: true,
            message: "Job deleted successfully"
        });
    }
);
