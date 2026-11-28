import { Router } from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import { prisma } from "../lib/prisma.js";

const router = Router();

router.use(requireAuth);

// Obtener todos los síntomas disponibles
router.get("/", async (req, res) => {
    try {
        const symptoms = await prisma.symptom.findMany({
            orderBy: {
                name: "asc"
            }
        });

        return res.status(200).json({ symptoms });

    } catch (error) {
        console.error("Error al consultar síntomas:", error);

        return res.status(500).json({
            message: "No se pudieron consultar los síntomas"
        });
    }
});

export default router;