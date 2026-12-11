
import Candidate from "../models/Candidate.js";
import Job from "../models/Job.js";

export const validateJobReference = async (jobId) => {
    if (!jobId) return;

    const job = await Job.exists({ _id: jobId });

    if (!job) {
        const error = new Error("Assigned job not found");
        error.statusCode = 404;
        throw error;
    }
};

export const changeCandidateStage = async (
    candidateId,
    stage
) => {
    const candidate = await Candidate.findByIdAndUpdate(
        candidateId,
        { $set: { stage } },
        {
            new: true,
            runValidators: true
        }
    );

    if (!candidate) {
        const error = new Error("Candidate not found");
        error.statusCode = 404;
        throw error;
    }

    return candidate;
};
