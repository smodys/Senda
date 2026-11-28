
import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

// GET /api/community
// Obtener todas las publicaciones (público)
router.get("/", async (req, res) => {
    try {
        const posts = await prisma.post.findMany({
            orderBy: {
                createdAt: "desc"
            },
            include: {
                user: {
                    select: {
                        username: true
                    }
                },
                comments: {
                    orderBy: {
                        createdAt: "asc"
                    },
                    include: {
                        user: {
                            select: {
                                username: true
                            }
                        }
                    }
                },
                likes: {
                    select: {
                        userId: true
                    }
                }
            }
        });

        const publicaciones = posts.map((post) => ({
            id: post.id,
            content: post.content,
            createdAt: post.createdAt,
            author: post.user.username,
            likesCount: post.likes.length,
            likedByMe: post.likes.some(
                (like) => like.userId === req.session.userId
            ),
            comments: post.comments.map((comment) => ({
                id: comment.id,
                content: comment.content,
                author: comment.user.username,
                createdAt: comment.createdAt
            }))
        }));

        res.json({ posts: publicaciones });

    } catch (error) {
        console.error("Error al cargar publicaciones:", error);

        res.status(500).json({
            message: "No se pudieron cargar las publicaciones"
        });
    }
});


// POST /api/community
// Crear una publicación (requiere iniciar sesión)
router.post("/", requireAuth, async (req, res) => {
    try {
        const { content } = req.body;

        if (
            typeof content !== "string" ||
            content.trim().length === 0 ||
            content.trim().length > 2000
        ) {
            return res.status(400).json({
                message: "La publicación debe tener entre 1 y 2000 caracteres"
            });
        }

        const post = await prisma.post.create({
            data: {
                content: content.trim(),
                userId: req.session.userId!
            },
            include: {
                user: {
                    select: {
                        username: true
                    }
                }
            }
        });

        res.status(201).json({
            message: "Publicación creada correctamente",
            post: {
                id: post.id,
                content: post.content,
                createdAt: post.createdAt,
                author: post.user.username,
                likesCount: 0,
                likedByMe: false,
                comments: []
            }
        });

    } catch (error) {
        console.error("Error al crear publicación:", error);

        res.status(500).json({
            message: "No se pudo crear la publicación"
        });
    }
});


// POST /api/community/:id/like
// Dar o quitar un like (requiere iniciar sesión)
router.post("/:id/like", requireAuth, async (req, res) => {
    try {
        const postId = Number(req.params.id);
        const userId = req.session.userId!;

        if (!Number.isInteger(postId) || postId <= 0) {
            return res.status(400).json({
                message: "Identificador de publicación no válido"
            });
        }

        const post = await prisma.post.findUnique({
            where: { id: postId }
        });

        if (!post) {
            return res.status(404).json({
                message: "La publicación no existe"
            });
        }

        const likeExistente = await prisma.like.findUnique({
            where: {
                userId_postId: {
                    userId,
                    postId
                }
            }
        });

        let likedByMe: boolean;

        if (likeExistente) {
            await prisma.like.delete({
                where: {
                    userId_postId: {
                        userId,
                        postId
                    }
                }
            });

            likedByMe = false;

        } else {
            await prisma.like.create({
                data: {
                    userId,
                    postId
                }
            });

            likedByMe = true;
        }

        const likesCount = await prisma.like.count({
            where: { postId }
        });

        res.json({
            likedByMe,
            likesCount
        });

    } catch (error) {
        console.error("Error al gestionar like:", error);

        res.status(500).json({
            message: "No se pudo gestionar el like"
        });
    }
});


// POST /api/community/:id/comments
// Añadir un comentario (requiere iniciar sesión)
router.post("/:id/comments", requireAuth, async (req, res) => {
    try {
        const postId = Number(req.params.id);
        const { content } = req.body;

        if (!Number.isInteger(postId) || postId <= 0) {
            return res.status(400).json({
                message: "Identificador de publicación no válido"
            });
        }

        if (
            typeof content !== "string" ||
            content.trim().length === 0 ||
            content.trim().length > 1000
        ) {
            return res.status(400).json({
                message: "El comentario debe tener entre 1 y 1000 caracteres"
            });
        }

        const post = await prisma.post.findUnique({
            where: { id: postId }
        });

        if (!post) {
            return res.status(404).json({
                message: "La publicación no existe"
            });
        }

        const comment = await prisma.comment.create({
            data: {
                content: content.trim(),
                userId: req.session.userId!,
                postId
            },
            include: {
                user: {
                    select: {
                        username: true
                    }
                }
            }
        });

        res.status(201).json({
            message: "Comentario añadido correctamente",
            comment: {
                id: comment.id,
                content: comment.content,
                author: comment.user.username,
                createdAt: comment.createdAt
            }
        });

    } catch (error) {
        console.error("Error al crear comentario:", error);

        res.status(500).json({
            message: "No se pudo añadir el comentario"
        });
    }
});

export default router;
