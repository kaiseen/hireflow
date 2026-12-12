
import express from "express";

import {
    protect
} from "../middleware/authMiddleware.js";

import {
    authorize
} from "../middleware/roleMiddleware.js";

import {
    chat
} from "../controllers/assistantController.js";

const router = express.Router();

router.post(
    "/chat",
    protect,
    authorize("admin", "recruiter", "viewer"),
    chat
);

export default router;
