
import mongoose from "mongoose";

const chunkSchema = new mongoose.Schema(
    {
        chunkIndex: {
            type: Number,
            required: true
        },

        text: {
            type: String,
            required: true
        },

        page: {
            type: Number,
            default: null
        }
    },
    { _id: false }
);

const documentSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200
        },

        originalName: {
            type: String,
            required: true
        },

        fileType: {
            type: String,
            enum: ["pdf", "docx", "txt"],
            required: true
        },

        fileSize: {
            type: Number,
            required: true
        },

        contentHash: {
            type: String,
            required: true,
            unique: true
        },

        chunks: {
            type: [chunkSchema],
            required: true
        },

        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

documentSchema.index({
    title: "text",
    "chunks.text": "text"
});

export default mongoose.model(
    "Document",
    documentSchema
);
