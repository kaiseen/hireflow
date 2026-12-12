
import Candidate from "../../models/Candidate.js";
import Job from "../../models/Job.js";
import { z } from "zod";

export const getRecruitmentStats = async (args) => {

    z.object({}).strict().parse(args);

    const [
        totalCandidates,
        totalJobs,
        openJobs,
        pipeline
    ] = await Promise.all([

        Candidate.countDocuments(),

        Job.countDocuments(),

        Job.countDocuments({
            status: "Open"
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

    const hiringPipeline = Object.fromEntries(
        stages.map(stage => [
            stage,
            pipeline.find(item =>
                item._id === stage
            )?.count || 0
        ])
    );

    return {
        total: 1,
        returned: 1,
        truncated: false,

        records: [
            {
                type: "statistics",
                recordId: "recruitment-stats",
                title: "Live recruitment statistics",

                data: {
                    totalCandidates,
                    totalJobs,
                    openJobs,
                    hiringPipeline,
                    retrievedAt: new Date().toISOString()
                }
            }
        ]
    };
};
