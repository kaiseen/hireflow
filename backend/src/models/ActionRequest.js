
import mongoose from "mongoose";

const actionRequestSchema = new mongoose.Schema(
    {
        actionType: {
            type: String,
            enum: ["UPDATE_CANDIDATE_STAGE"],
            required: true
        },

        candidate: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Candidate",
            required: true
        },

        candidateName: {
            type: String,
            required: true
        },

        currentStage: {
            type: String,
            required: true
        },

        proposedStage: {
            type: String,
            required: true
        },

        candidateUpdatedAt: {
            type: Date,
            required: true
        },

        requestedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        status: {
            type: String,
            enum: [
                "pending",
                "approved",
                "rejected",
                "expired",
                "failed"
            ],
            default: "pending"
        },

        resolvedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        resolvedAt: {
            type: Date,
            default: null
        },

        expiresAt: {
            type: Date,
            required: true
        }
    },
    {
        timestamps: true
    }
);

actionRequestSchema.index({
    requestedBy: 1,
    status: 1
});

export default mongoose.model(
    "ActionRequest",
    actionRequestSchema
);
