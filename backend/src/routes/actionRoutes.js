
import express from "express";

import {
    protect
} from "../middleware/authMiddleware.js";

import {
    authorize
} from "../middleware/roleMiddleware.js";

import {
    listActions,
    approveAction,
    rejectAction
} from "../controllers/actionController.js";

const router = express.Router();

router.use(
    protect,
    authorize("admin", "recruiter")
);

router.get("/", listActions);

router.post("/:id/approve", approveAction);

router.post("/:id/reject", rejectAction);

export default router;
