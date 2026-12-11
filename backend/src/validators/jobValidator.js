
import { z } from "zod";

export const createJobSchema = z.object({
    title: z.string().trim().min(2).max(150),

    department: z.string().trim().min(2).max(100),

    description: z.string().trim().min(10).max(5000),

    requiredSkills: z.array(
        z.string().trim().min(1).max(80)
    ).max(100).optional(),

    experienceRequired: z.number()
        .min(0).max(60).optional(),

    location: z.string().trim().max(150).optional(),

    status: z.enum([
        "Open",
        "Closed",
        "On Hold"
    ]).optional()
}).strict();

export const updateJobSchema =
    createJobSchema.partial()
        .refine(data => Object.keys(data).length > 0, {
            message: "At least one field is required"
        });
