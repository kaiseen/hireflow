
import express from "express";

import {
    importCandidates
} from "../controllers/importController.js";

import {
    protect
} from "../middleware/authMiddleware.js";

import {
    authorize
} from "../middleware/roleMiddleware.js";

import {
    uploadCSV
} from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.post(
    "/candidates",
    protect,
    authorize("admin", "recruiter"),
    uploadCSV.single("file"),
    importCandidates
);

export default router;
