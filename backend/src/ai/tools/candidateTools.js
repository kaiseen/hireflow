
import Candidate from "../../models/Candidate.js";
import { z } from "zod";

const schema = z.object({
    name: z.string().trim().min(1).max(100).optional(),

    skills: z.array(
        z.string().trim().min(1).max(80)
    ).max(10).optional(),

    minExperience: z.number()
        .min(0).max(60).optional(),

    maxNoticePeriod: z.number()
        .int().min(0).max(365).optional(),

    stage: z.enum([
        "Applied",
        "Screening",
        "Interview",
        "Offer",
        "Hired",
        "Rejected"
    ]).optional(),

    limit: z.number()
        .int().min(1).max(20).default(10)

}).strict();

const escapeRegex = value =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const searchCandidates = async (args) => {

    const input = schema.parse(args);

    const filter = {};

    if (input.name) {
        filter.name = {
            $regex: escapeRegex(input.name),
            $options: "i"
        };
    }

    if (input.skills?.length) {
        filter.skills = {
            $all: input.skills.map(skill =>
                new RegExp(
                    `^${escapeRegex(skill)}$`,
                    "i"
                )
            )
        };
    }

    if (input.minExperience !== undefined) {
        filter.experience = {
            $type: "number",
            $gte: input.minExperience
        };
    }

    if (input.maxNoticePeriod !== undefined) {
        filter.noticePeriod = {
            $type: "number",
            $gte: 0,
            $lte: input.maxNoticePeriod
        };
    }

    if (input.stage) {
        filter.stage = input.stage;
    }

    const [candidates, total] = await Promise.all([

        Candidate.find(filter)
            .select(
                "name skills experience noticePeriod availabilityDate stage currentJob"
            )
            .populate("currentJob", "title")
            .sort({ name: 1, _id: 1 })
            .limit(input.limit)
            .lean(),

        Candidate.countDocuments(filter)

    ]);

    return {
        total,
        returned: candidates.length,
        truncated: total > candidates.length,

        records: candidates.map(candidate => ({
            type: "candidate",
            recordId: String(candidate._id),
            title: candidate.name,

            data: {
                name: candidate.name,
                skills: candidate.skills,
                experience: candidate.experience ?? null,
                noticePeriod: candidate.noticePeriod ?? null,
                availabilityDate: candidate.availabilityDate ?? null,
                stage: candidate.stage,
                job: candidate.currentJob?.title ?? null
            }
        }))
    };
};
