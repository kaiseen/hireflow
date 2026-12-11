
import express from "express";

import {
    createCandidate,
    getCandidates,
    getCandidateById,
    updateCandidate,
    updateCandidateStage,
    deleteCandidate
} from "../controllers/candidateController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validate.js";

import {
    createCandidateSchema,
    updateCandidateSchema,
    updateStageSchema
} from "../validators/candidateValidator.js";

const router = express.Router();

router.use(protect);

router.route("/")
    .get(getCandidates)
    .post(
        authorize("admin", "recruiter"),
        validate(createCandidateSchema),
        createCandidate
    );

router.patch(
    "/:id/stage",
    authorize("admin", "recruiter"),
    validate(updateStageSchema),
    updateCandidateStage
);

router.route("/:id")
    .get(getCandidateById)
    .put(
        authorize("admin", "recruiter"),
        validate(updateCandidateSchema),
        updateCandidate
    )
    .delete(
        authorize("admin"),
        deleteCandidate
    );

export default router;
