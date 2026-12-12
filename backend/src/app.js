
import express from "express";
import cors from "cors";
import importRoutes from "./routes/importRoutes.js";
import assistantRoutes from "./routes/assistantRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import candidateRoutes from "./routes/candidateRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import documentRoutes from "./routes/documentRoutes.js";
import actionRoutes from "./routes/actionRoutes.js";
import auditRoutes from "./routes/auditRoutes.js";

import {
    errorHandler
} from "./middleware/errorMiddleware.js";

const app = express();

const allowedOrigins = (
    process.env.CLIENT_URL ||
    "http://localhost:5173"
)
    .split(",")
    .map(origin => origin.trim())
    .filter(Boolean);

if (process.env.NODE_ENV !== "production") {
    allowedOrigins.push("https://hoppscotch.io");
}

app.use(cors({
    origin: allowedOrigins,
    credentials: true,
    methods: [
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS"
    ],
    allowedHeaders: [
        "Content-Type",
        "Authorization"
    ]
}));

app.use(express.json({ limit: "1mb" }));

app.use(express.urlencoded({
    extended: true
}));

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "HireFlow AI API is running"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/candidates", candidateRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/import", importRoutes);
app.use("/api/assistant", assistantRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/actions", actionRoutes);
app.use("/api/audit", auditRoutes);

// Unknown routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Centralized error handler
app.use(errorHandler);

export default app;
