
import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        department: {
            type: String,
            required: true
        },

        description: {
            type: String,
            required: true
        },

        requiredSkills: {
            type: [String],
            default: []
        },

        experienceRequired: {
            type: Number,
            default: 0,
            min: 0
        },

        location: {
            type: String,
            default: "Remote"
        },

        status: {
            type: String,
            enum: ["Open", "Closed", "On Hold"],
            default: "Open"
        }
    },
    {
        timestamps: true
    }
);

const Job = mongoose.model("Job", jobSchema);

export default Job;
