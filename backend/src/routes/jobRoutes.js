
import express from "express";

import {
    createJob,
    getJobs,
    getJobById,
    updateJob,
    deleteJob
} from "../controllers/jobController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validate.js";

import {
    createJobSchema,
    updateJobSchema
} from "../validators/jobValidator.js";

const router = express.Router();

router.use(protect);

router.route("/")
    .get(getJobs)
    .post(
        authorize("admin", "recruiter"),
        validate(createJobSchema),
        createJob
    );

router.route("/:id")
    .get(getJobById)
    .put(
        authorize("admin", "recruiter"),
        validate(updateJobSchema),
        updateJob
    )
    .delete(
        authorize("admin"),
        deleteJob
    );

export default router;
