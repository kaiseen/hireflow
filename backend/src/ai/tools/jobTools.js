
import Job from "../../models/Job.js";
import { z } from "zod";

const schema = z.object({

    title: z.string()
        .trim().min(1).max(150).optional(),

    department: z.string()
        .trim().min(1).max(100).optional(),

    skill: z.string()
        .trim().min(1).max(80).optional(),

    status: z.enum([
        "Open",
        "Closed",
        "On Hold"
    ]).optional(),

    limit: z.number()
        .int().min(1).max(20).default(10)

}).strict();

const escapeRegex = value =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const searchJobs = async (args) => {

    const input = schema.parse(args);

    const filter = {};

    if (input.title) {
        filter.title = {
            $regex: escapeRegex(input.title),
            $options: "i"
        };
    }

    if (input.department) {
        filter.department = {
            $regex: escapeRegex(input.department),
            $options: "i"
        };
    }

    if (input.skill) {
        filter.requiredSkills = {
            $regex: `^${escapeRegex(input.skill)}$`,
            $options: "i"
        };
    }

    if (input.status) {
        filter.status = input.status;
    }

    const [jobs, total] = await Promise.all([

        Job.find(filter)
            .select(
                "title department requiredSkills experienceRequired location status"
            )
            .sort({ createdAt: -1 })
            .limit(input.limit)
            .lean(),

        Job.countDocuments(filter)

    ]);

    return {
        total,
        returned: jobs.length,
        truncated: total > jobs.length,

        records: jobs.map(job => ({
            type: "job",
            recordId: String(job._id),
            title: job.title,

            data: {
                title: job.title,
                department: job.department,
                requiredSkills: job.requiredSkills,
                experienceRequired: job.experienceRequired,
                location: job.location,
                status: job.status
            }
        }))
    };
};
