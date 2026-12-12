
import { z } from "zod";

export const stages = [
    "Applied",
    "Screening",
    "Interview",
    "Offer",
    "Hired",
    "Rejected"
];

const objectId = z.string().regex(
    /^[a-fA-F0-9]{24}$/,
    "Invalid MongoDB ID"
);

export const createCandidateSchema = z.object({
    name: z.string().trim().min(2).max(100),

    email: z.string().trim().email()
        .transform(value => value.toLowerCase()),

    phone: z.string().trim().max(25).optional(),

    skills: z.array(
        z.string().trim().min(1).max(80)
    ).max(100).optional(),

    experience: z.number()
        .min(0)
        .max(60)
        .nullable()
        .optional(),
    
    noticePeriod: z.number().int()
        .min(0).max(365).nullable().optional(),

    availabilityDate: z.string()
        .datetime({ offset: true })
        .nullable().optional(),

    currentJob: objectId.nullable().optional(),

    stage: z.enum(stages).optional(),

    source: z.string().trim().max(100).optional()
}).strict();

export const updateCandidateSchema =
    createCandidateSchema
        .omit({ stage: true })
        .partial()
        .refine(data => Object.keys(data).length > 0, {
            message: "At least one field is required"
        });

export const updateStageSchema = z.object({
    stage: z.enum(stages)
}).strict();
