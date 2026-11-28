import { prisma } from "./lib/prisma.js";

const symptoms = [
    "Náuseas",
    "Sensibilidad a la luz",
    "Sensibilidad al ruido",
    "Mareos"
];
const factors = [
    { name: "Falta de sueño", category: "Sueño" },
    { name: "Exceso de sueño", category: "Sueño" },
    { name: "Saltarse comidas", category: "Alimentación" },
    { name: "Ayuno", category: "Alimentación" },
    { name: "Poca hidratación", category: "Hidratación" },
    { name: "Estrés", category: "Entorno" },
    { name: "Cambios meteorológicos", category: "Entorno" },
    { name: "Luz intensa", category: "Entorno" },
    { name: "Ruido", category: "Entorno" },
    { name: "Actividad física intensa", category: "Hábitos" },
    { name: "Cambios de rutina", category: "Hábitos" }
];

async function main() {
    for (const name of symptoms) {
        const existingSymptom = await prisma.symptom.findFirst({
            where: { name }
        });

        if (!existingSymptom) {
            await prisma.symptom.create({
                data: { name }
            });

            console.log(`Síntoma creado: ${name}`);
        }
    }
    for (const factor of factors) {
    const existingFactor = await prisma.factor.findFirst({
        where: {
            name: factor.name,
            userId: null
        }
    });

    if (!existingFactor) {
        await prisma.factor.create({
            data: {
                name: factor.name,
                category: factor.category,
                isCustom: false,
                userId: null
            }
        });

        console.log(`Factor creado: ${factor.name}`);
    }
    }
}

main()
    .catch((error) => {
        console.error("Error al inicializar los datos:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });