import { z } from "zod";

export const createEpisodeSchema = z.object({
    date: z.iso.date(),
    startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    endTime: z.string()
        .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
        .optional(),
    intensity: z.number().int().min(1).max(10),
    location: z.string().min(1),
    notes: z.string().optional(),
    symptomIds: z.array(z.number().int().positive()).default([]),
    factorIds: z.array(z.number().int().positive()).default([])
});