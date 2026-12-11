
import Candidate from "../models/Candidate.js";
import Job from "../models/Job.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getDashboardStats = asyncHandler(
    async (req, res) => {
        const [
            totalCandidates,
            openJobs,
            interviews,
            hired,
            pipeline
        ] = await Promise.all([
            Candidate.countDocuments(),

            Job.countDocuments({
                status: "Open"
            }),

            Candidate.countDocuments({
                stage: "Interview"
            }),

            Candidate.countDocuments({
                stage: "Hired"
            }),

            Candidate.aggregate([
                {
                    $group: {
                        _id: "$stage",
                        count: { $sum: 1 }
                    }
                }
            ])
        ]);

        const stages = [
            "Applied",
            "Screening",
            "Interview",
            "Offer",
            "Hired",
            "Rejected"
        ];

        const hiringPipeline = stages.map(stage => ({
            stage,
            count: pipeline.find(
                item => item._id === stage
            )?.count || 0
        }));

        res.json({
            success: true,
            data: {
                totalCandidates,
                openJobs,
                interviews,
                hired,
                hiringPipeline
            }
        });
    }
);
