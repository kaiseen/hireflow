
import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
    {
        action: {
            type: String,
            required: true
        },

        performedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        actionRequest: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ActionRequest"
        },

        entityType: {
            type: String,
            required: true
        },

        entityId: {
            type: String,
            required: true
        },

        before: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        },

        after: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        },

        outcome: {
            type: String,
            enum: [
                "success",
                "rejected",
                "failed",
                "pending"
            ],
            required: true
        }
    },
    {
        timestamps: true
    }
);

auditLogSchema.index({ createdAt: -1 });

export default mongoose.model(
    "AuditLog",
    auditLogSchema
);
