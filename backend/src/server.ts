import express from "express";
import session from "express-session";
import { sessionStore } from "./lib/sessionStore.js";
import { prisma } from "./lib/prisma.js";
import authRoutes from "./routes/authRoutes.js";
import episodeRoutes from "./routes/episodeRoutes.js";
import symptomRoutes from "./routes/symptomRoutes.js";
import factorRoutes from "./routes/factorRoutes.js";
import communityRoutes from "./routes/communityRoutes.js";
import cors from "cors";
const app = express();
app.use(cors({
    origin: "http://localhost:3000",
    credentials: true
}));
const PORT = 3001;

app.use(express.json());
app.use(session({
    name: "senda.sid",
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 1000 * 60 * 60 * 24
    }
}));
app.use("/api/episodes", episodeRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/symptoms", symptomRoutes);
app.use("/api/factors", factorRoutes);
app.use("/api/community", communityRoutes);

app.get("/", (req, res) => {
    res.send("API de Senda funcionando");
});
app.get("/api/health", (req, res) => {
    res.json({
        status: "ok",
        message: "Senda API funcionando"
    });
});




app.get("/api/db-test", async (req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;

        res.json({
            status: "ok",
            message: "Conexión con MySQL correcta"
        });
    } catch (error) {
        console.error("Error al conectar con MySQL:", error);

        res.status(500).json({
            status: "error",
            message: "No se pudo conectar con la base de datos"
        });
    }
});
app.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
});