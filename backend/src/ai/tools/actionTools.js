
import { z } from "zod";

import {
    proposeStageChange
} from "../../services/actionService.js";

const schema = z.object({

    candidateId: z.string()
        .regex(/^[a-fA-F0-9]{24}$/),

    proposedStage: z.enum([
        "Applied",
        "Screening",
        "Interview",
        "Offer",
        "Hired",
        "Rejected"
    ])

}).strict();

export const proposeCandidateStage = async (
    args,
    user
) => {

    const input = schema.parse(args);

    const action = await proposeStageChange(
        input.candidateId,
        input.proposedStage,
        user
    );

    return {
        total: 1,
        returned: 1,
        truncated: false,

        records: [
            {
                type: "action",
                recordId: String(action._id),
                title: "Candidate stage change proposal",

                data: {
                    actionId: String(action._id),
                    candidateName: action.candidateName,
                    currentStage: action.currentStage,
                    proposedStage: action.proposedStage,
                    status: action.status,
                    expiresAt: action.expiresAt
                }
            }
        ]
    };
};
