
import mongoose from "mongoose";

import Candidate from "../models/Candidate.js";
import ActionRequest from "../models/ActionRequest.js";
import AuditLog from "../models/AuditLog.js";

const allowedRoles = ["admin", "recruiter"];

const stages = [
    "Applied",
    "Screening",
    "Interview",
    "Offer",
    "Hired",
    "Rejected"
];

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const verifyPermission = user => {

    if (!user || !allowedRoles.includes(user.role)) {
        throw createError("Permission denied", 403);
    }
};

export const proposeStageChange = async (
    candidateId,
    proposedStage,
    user
) => {

    verifyPermission(user);

    if (!mongoose.isValidObjectId(candidateId)) {
        throw createError("Invalid candidate ID", 400);
    }

    if (!stages.includes(proposedStage)) {
        throw createError("Invalid recruitment stage", 400);
    }

    return mongoose.connection.transaction(
        async session => {

            const candidate = await Candidate
                .findById(candidateId)
                .session(session);

            if (!candidate) {
                throw createError("Candidate not found", 404);
            }

            if (candidate.stage === proposedStage) {
                throw createError(
                    "Candidate is already in this stage",
                    409
                );
            }

            const [action] = await ActionRequest.create(
                [
                    {
                        actionType: "UPDATE_CANDIDATE_STAGE",
                        candidate: candidate._id,
                        candidateName: candidate.name,
                        currentStage: candidate.stage,
                        proposedStage,
                        candidateUpdatedAt: candidate.updatedAt,
                        requestedBy: user._id,
                        expiresAt: new Date(
                            Date.now() + 15 * 60 * 1000
                        )
                    }
                ],
                { session }
            );

            await AuditLog.create(
                [
                    {
                        action: "AI_ACTION_PROPOSED",
                        performedBy: user._id,
                        actionRequest: action._id,
                        entityType: "Candidate",
                        entityId: String(candidate._id),
                        before: {
                            stage: candidate.stage
                        },
                        after: {
                            proposedStage
                        },
                        outcome: "pending"
                    }
                ],
                { session }
            );

            return action;
        }
    );
};

export const resolveAction = async (
    actionId,
    decision,
    user
) => {

    verifyPermission(user);

    if (!mongoose.isValidObjectId(actionId)) {
        throw createError("Invalid action ID", 400);
    }

    if (!["approve", "reject"].includes(decision)) {
        throw createError("Invalid decision", 400);
    }

    return mongoose.connection.transaction(
        async session => {

            const action = await ActionRequest.findOne({
                _id: actionId,
                requestedBy: user._id
            }).session(session);

            if (!action) {
                throw createError("Action not found", 404);
            }

            if (action.status !== "pending") {
                throw createError(
                    "Action has already been resolved",
                    409
                );
            }

            const now = new Date();

            let outcome;
            let message;
            let auditAction;

            if (action.expiresAt <= now) {

                action.status = "expired";
                outcome = "failed";
                auditAction = "AI_ACTION_EXPIRED";
                message = "Action has expired";

            } else if (decision === "reject") {

                action.status = "rejected";
                outcome = "rejected";
                auditAction = "AI_ACTION_REJECTED";
                message = "Action rejected. No candidate changes made.";

            } else {

                const candidate =
                    await Candidate.findOneAndUpdate(
                        {
                            _id: action.candidate,
                            stage: action.currentStage,
                            updatedAt: action.candidateUpdatedAt
                        },
                        {
                            $set: {
                                stage: action.proposedStage
                            }
                        },
                        {
                            new: true,
                            runValidators: true,
                            session
                        }
                    );

                if (!candidate) {

                    action.status = "failed";
                    outcome = "failed";
                    auditAction = "AI_ACTION_STALE";

                    message =
                        "Candidate changed after proposal. Create a new proposal.";

                } else {

                    action.status = "approved";
                    outcome = "success";
                    auditAction = "AI_ACTION_APPROVED";

                    message =
                        "Candidate stage updated successfully";
                }
            }

            action.resolvedBy = user._id;
            action.resolvedAt = now;

            await action.save({ session });

            await AuditLog.create(
                [
                    {
                        action: auditAction,
                        performedBy: user._id,
                        actionRequest: action._id,
                        entityType: "Candidate",
                        entityId: String(action.candidate),

                        before: {
                            stage: action.currentStage
                        },

                        after:
                            outcome === "success"
                                ? { stage: action.proposedStage }
                                : null,

                        outcome
                    }
                ],
                { session }
            );

            return {
                action,
                message
            };
        }
    );
};
