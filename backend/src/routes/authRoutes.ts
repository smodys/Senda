import { Router } from "express";
import { registerSchema, loginSchema } from "../schemas/userSchema.js";
import { prisma } from "../lib/prisma.js";
import bcrypt from "bcrypt";

const router = Router();

// REGISTRO
router.post("/register", async (req, res) => {
    const resultado = registerSchema.safeParse(req.body);

    if (!resultado.success) {
        return res.status(400).json({
            message: "Datos no válidos",
            errors: resultado.error.issues
        });
    }

    const { name, username, email, password } = resultado.data;

    const existingUser = await prisma.user.findFirst({
        where: {
            OR: [{ email }, { username }]
        }
    });

    if (existingUser) {
        return res.status(409).json({
            message: "El email o nombre de usuario ya está registrado"
        });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
        data: {
            name,
            username,
            email,
            password: hashedPassword
        }
    });

    return res.status(201).json({
        message: "Usuario registrado correctamente",
        user: {
            id: user.id,
            name: user.name,
            username: user.username,
            email: user.email
        }
    });
});

// LOGIN
router.post("/login", async (req, res) => {
    const resultado = loginSchema.safeParse(req.body);

    if (!resultado.success) {
        return res.status(400).json({
            message: "Datos no válidos",
            errors: resultado.error.issues
        });
    }

    const { email, password } = resultado.data;

    const user = await prisma.user.findUnique({
        where: { email }
    });

    if (!user) {
        return res.status(401).json({
            message: "Email o contraseña incorrectos"
        });
    }

    const passwordIsValid = await bcrypt.compare(password, user.password);

    if (!passwordIsValid) {
        return res.status(401).json({
            message: "Email o contraseña incorrectos"
        });
    }

    req.session.userId = user.id;

    return res.status(200).json({
        message: "Inicio de sesión correcto",
        user: {
            id: user.id,
            name: user.name,
            username: user.username,
            email: user.email
        }
    });
});

// USUARIO ACTUAL
router.get("/me", async (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({
            message: "No has iniciado sesión"
        });
    }

    const user = await prisma.user.findUnique({
        where: { id: req.session.userId },
        select: {
            id: true,
            name: true,
            username: true,
            email: true
        }
    });

    if (!user) {
        return res.status(401).json({
            message: "Usuario no encontrado"
        });
    }

    return res.status(200).json({ user });
});

// LOGOUT
router.post("/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: "No se pudo cerrar la sesión"
            });
        }

        res.clearCookie("senda.sid");

        return res.status(200).json({
            message: "Sesión cerrada correctamente"
        });
    });
});

export default router;