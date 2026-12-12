
import express from "express";

import {
    protect
} from "../middleware/authMiddleware.js";

import {
    authorize
} from "../middleware/roleMiddleware.js";

import {
    uploadDocument
} from "../middleware/uploadMiddleware.js";

import {
    upload,
    list,
    remove
} from "../controllers/documentController.js";

const router = express.Router();

router.use(protect);

router.get(
    "/",
    authorize("admin", "recruiter", "viewer"),
    list
);

router.post(
    "/",
    authorize("admin", "recruiter"),
    uploadDocument.single("file"),
    upload
);

router.delete(
    "/:id",
    authorize("admin"),
    remove
);

export default router;
