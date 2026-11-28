import { Router } from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import { prisma } from "../lib/prisma.js";
import { z } from "zod";

const router = Router();

router.use(requireAuth);

// Obtener los factores disponibles para el usuario
router.get("/", async (req, res) => {
    try {
        const factors = await prisma.factor.findMany({
            where: {
                OR: [
                    { userId: null },
                    { userId: req.session.userId! }
                ]
            },
            orderBy: {
                name: "asc"
            }
        });

        return res.status(200).json({ factors });

    } catch (error) {
        console.error("Error al consultar factores:", error);

        return res.status(500).json({
            message: "No se pudieron consultar los factores"
        });
    }
});
router.post("/", async (req, res) => {
    const schema = z.object({
        name: z.string().trim().min(1).max(50),
        category: z.string().trim().min(1).max(50)
    });

    const resultado = schema.safeParse(req.body);

    if (!resultado.success) {
        return res.status(400).json({
            message: "Datos no válidos",
            errors: resultado.error.issues
        });
    }

    try {
        const { name, category } = resultado.data;

        const factor = await prisma.factor.create({
            data: {
                name,
                category,
                isCustom: true,
                userId: req.session.userId!
            }
        });

        return res.status(201).json({
            message: "Factor creado correctamente",
            factor
        });

    } catch (error) {
        console.error("Error al crear factor:", error);

        return res.status(500).json({
            message: "No se pudo crear el factor"
        });
    }
});
export default router;