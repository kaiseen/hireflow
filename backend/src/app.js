
import express from "express";
import cors from "cors";

const app = express();

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true
}));

app.use(express.json({ limit: "1mb" }));

app.use(express.urlencoded({
    extended: true
}));

// Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "HireFlow AI API is running"
    });
});

export default app;
