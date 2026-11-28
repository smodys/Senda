import express from "express";
import { registerSchema } from "./schemas/userSchema.js";
const app = express();

const PORT = 3001;

app.use(express.json());

app.get("/", (req, res) => {
    res.send("API de Senda funcionando");
});
app.get("/api/health", (req, res) => {
    res.json({
        status: "ok",
        message: "Senda API funcionando"
    });
});
app.post("/api/register", (req, res) => {
    const resultado = registerSchema.safeParse(req.body);

    if (!resultado.success) {
        return res.status(400).json({
            message: "Datos no válidos",
            errors: resultado.error.issues
        });
    }

    const { name, email } = resultado.data;

    return res.status(200).json({
        message: "Datos válidos",
        user: { name, email }
    });
});
app.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
});