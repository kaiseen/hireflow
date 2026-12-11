
import mongoose from "mongoose";

const candidateSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        phone: {
            type: String,
            trim: true
        },

        skills: {
            type: [String],
            default: []
        },

        experience: {
            type: Number,
            min: 0,
            default: null
        },

        noticePeriod: {
            type: Number,
            min: 0,
            default: null
        },

        availabilityDate: {
            type: Date,
            default: null
        },

        currentJob: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Job",
            default: null
        },

        stage: {
            type: String,
            enum: [
                "Applied",
                "Screening",
                "Interview",
                "Offer",
                "Hired",
                "Rejected"
            ],
            default: "Applied"
        },

        resumeUrl: {
            type: String,
            default: ""
        },

        source: {
            type: String,
            default: "Manual"
        }
    },
    {
        timestamps: true
    }
);

// Useful indexes for searching candidates
candidateSchema.index(
    { email: 1 },
    { unique: true }
);

candidateSchema.index({ stage: 1 });
candidateSchema.index({ skills: 1 });

const Candidate = mongoose.model(
    "Candidate",
    candidateSchema
);

export default Candidate;
