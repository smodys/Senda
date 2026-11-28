import { Router } from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import { prisma } from "../lib/prisma.js";
import { createEpisodeSchema } from "../schemas/episodeSchema.js";

const router = Router();

// Todas las rutas de episodios requieren autenticación
router.use(requireAuth);

router.post("/", async (req, res) => {
    const resultado = createEpisodeSchema.safeParse(req.body);

    if (!resultado.success) {
        return res.status(400).json({
            message: "Datos no válidos",
            errors: resultado.error.issues
        });
    }

    try {
        const {
            date,
            startTime,
            endTime,
            intensity,
            location,
            notes,
            symptomIds,
            factorIds
        } = resultado.data;

        const episode = await prisma.episode.create({
            data: {
                userId: req.session.userId!,
                date: new Date(`${date}T00:00:00.000Z`),
                startTime: new Date(`1970-01-01T${startTime}:00.000Z`),
                endTime: endTime
                    ? new Date(`1970-01-01T${endTime}:00.000Z`)
                    : null,
                intensity,
                location,
                notes: notes ?? null,

                symptoms: {
                    create: symptomIds.map((symptomId) => ({
                        symptom: {
                            connect: { id: symptomId }
                        }
                    }))
                },

                factors: {
                    create: factorIds.map((factorId) => ({
                        factor: {
                            connect: { id: factorId }
                        }
                    }))
                }
            },
            include: {
                symptoms: true,
                factors: true
            }
        });

        return res.status(201).json({
            message: "Episodio registrado correctamente",
            episode
        });

    } catch (error) {
        console.error("Error al crear episodio:", error);

        return res.status(500).json({
            message: "No se pudo registrar el episodio"
        });
    }
});
router.get("/", async (req, res) => {
    try {
        const episodes = await prisma.episode.findMany({
            where: {
                userId: req.session.userId!
            },
            include: {
                symptoms: {
                    include: {
                        symptom: true
                    }
                },
                factors: {
                    include: {
                        factor: true
                    }
                }
            },
            orderBy: {
                date: "desc"
            }
        });

        return res.status(200).json({
            episodes
        });

    } catch (error) {
        console.error("Error al consultar episodios:", error);

        return res.status(500).json({
            message: "No se pudieron consultar los episodios"
        });
    }
});
router.get("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "ID de episodio no válido"
            });
        }

        const episode = await prisma.episode.findFirst({
            where: {
                id,
                userId: req.session.userId!
            },
            include: {
                symptoms: {
                    include: {
                        symptom: true
                    }
                },
                factors: {
                    include: {
                        factor: true
                    }
                }
            }
        });

        if (!episode) {
            return res.status(404).json({
                message: "Episodio no encontrado"
            });
        }

        return res.status(200).json({ episode });

    } catch (error) {
        console.error("Error al consultar episodio:", error);

        return res.status(500).json({
            message: "No se pudo consultar el episodio"
        });
    }
});
router.put("/:id", async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "ID de episodio no válido"
        });
    }

    const resultado = createEpisodeSchema.safeParse(req.body);

    if (!resultado.success) {
        return res.status(400).json({
            message: "Datos no válidos",
            errors: resultado.error.issues
        });
    }

    try {
        const {
            date,
            startTime,
            endTime,
            intensity,
            location,
            notes,
            symptomIds,
            factorIds
        } = resultado.data;

        const existingEpisode = await prisma.episode.findFirst({
            where: {
                id,
                userId: req.session.userId!
            }
        });

        if (!existingEpisode) {
            return res.status(404).json({
                message: "Episodio no encontrado"
            });
        }

        const episode = await prisma.episode.update({
            where: { id },
            data: {
                date: new Date(`${date}T00:00:00.000Z`),
                startTime: new Date(`1970-01-01T${startTime}:00.000Z`),
                endTime: endTime
                    ? new Date(`1970-01-01T${endTime}:00.000Z`)
                    : null,
                intensity,
                location,
                notes: notes ?? null,

                symptoms: {
                    deleteMany: {},
                    create: symptomIds.map((symptomId) => ({
                        symptom: {
                            connect: { id: symptomId }
                        }
                    }))
                },

                factors: {
                    deleteMany: {},
                    create: factorIds.map((factorId) => ({
                        factor: {
                            connect: { id: factorId }
                        }
                    }))
                }
            },
            include: {
                symptoms: { include: { symptom: true } },
                factors: { include: { factor: true } }
            }
        });

        return res.status(200).json({
            message: "Episodio actualizado correctamente",
            episode
        });

    } catch (error) {
        console.error("Error al actualizar episodio:", error);

        return res.status(500).json({
            message: "No se pudo actualizar el episodio"
        });
    }
});
router.delete("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "ID de episodio no válido"
            });
        }

        const episode = await prisma.episode.findFirst({
            where: {
                id,
                userId: req.session.userId!
            }
        });

        if (!episode) {
            return res.status(404).json({
                message: "Episodio no encontrado"
            });
        }

        await prisma.episode.delete({
            where: { id }
        });

        return res.status(200).json({
            message: "Episodio eliminado correctamente"
        });

    } catch (error) {
        console.error("Error al eliminar episodio:", error);

        return res.status(500).json({
            message: "No se pudo eliminar el episodio"
        });
    }
});
export default router;