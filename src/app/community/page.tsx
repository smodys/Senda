"use client";

import { MessageCircle, Heart } from "lucide-react";
import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api";
import Link from "next/link";
import { UserRound } from "lucide-react";
import router from "next/router";

type Comentario = {
    id: number;
    content: string;
    author: string;
    createdAt: string;
};

type Publicacion = {
    id: number;
    content: string;
    createdAt: string;
    author: string;
    likesCount: number;
    likedByMe: boolean;
    comments: Comentario[];
};

export default function Community() {
    const [texto, setTexto] = useState("");
    const [publicaciones, setPublicaciones] = useState<Publicacion[]>([]);
    const [comentariosAbiertos, setComentariosAbiertos] = useState<number[]>([]);
    const [textoComentario, setTextoComentario] = useState<{ [id: number]: string }>({});
    const [cargando, setCargando] = useState(true);
    const [usuarioAutenticado, setUsuarioAutenticado] = useState(false);
    const [comprobandoSesion, setComprobandoSesion] = useState(true);
    // Cargar publicaciones al entrar en la página
    useEffect(() => {
        async function cargarPublicaciones() {
            try {
                const data = await apiFetch("/api/community");
                setPublicaciones(data.posts);
            } catch (error) {
                console.error("Error al cargar publicaciones:", error);
            } finally {
                setCargando(false);
            }
        }
        async function comprobarSesion() {
            try {
                await apiFetch("/api/auth/me");
                setUsuarioAutenticado(true);
            } catch {
                setUsuarioAutenticado(false);
            } finally {
                setComprobandoSesion(false);
            }
        }

        comprobarSesion();
        cargarPublicaciones();
    }, []);

    // Crear una publicación
    async function publicar(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();

        if (texto.trim() === "") return;

        try {
            const data = await apiFetch("/api/community", {
                method: "POST",
                body: JSON.stringify({
                    content: texto
                })
            });

            setPublicaciones((actuales) => [data.post, ...actuales]);
            setTexto("");
        } catch (error) {
            console.error("Error al publicar:", error);
        }
    }

    // Dar o quitar un like
    async function darLike(id: number) {
        try {
            const data = await apiFetch(`/api/community/${id}/like`, {
                method: "POST"
            });

            setPublicaciones((actuales) =>
                actuales.map((publicacion) =>
                    publicacion.id === id
                        ? {
                            ...publicacion,
                            likedByMe: data.likedByMe,
                            likesCount: data.likesCount
                        }
                        : publicacion
                )
            );
        } catch (error) {
            console.error("Error al dar like:", error);
        }
    }

    // Añadir un comentario
    async function añadirComentario(id: number) {
        const contenido = textoComentario[id] || "";

        if (contenido.trim() === "") return;

        try {
            const data = await apiFetch(`/api/community/${id}/comments`, {
                method: "POST",
                body: JSON.stringify({
                    content: contenido
                })
            });

            setPublicaciones((actuales) =>
                actuales.map((publicacion) =>
                    publicacion.id === id
                        ? {
                            ...publicacion,
                            comments: [...publicacion.comments, data.comment]
                        }
                        : publicacion
                )
            );

            setTextoComentario((actuales) => ({
                ...actuales,
                [id]: ""
            }));
        } catch (error) {
            console.error("Error al añadir comentario:", error);
        }
    }

    // Mostrar u ocultar comentarios
    function mostrarComentarios(id: number) {
        setComentariosAbiertos((actuales) =>
            actuales.includes(id)
                ? actuales.filter((i) => i !== id)
                : [...actuales, id]
        );
    }

    return (
        <main className="min-h-screen bg-[#F7F9F7] px-6 py-12 text-[#173D32]">
            <div className="mx-auto max-w-7xl">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-4xl font-bold tracking-tight text-[#173D32]">
                            Comunidad
                        </h1>

                        <p className="mt-3 text-[#53675C]">
                            Comparte tus experiencias y conecta con otras personas.
                        </p>
                    </div>

                    <Link
                        href="/dashboard"
                        className="flex items-center gap-2 rounded-xl border border-[#DDE7DF] bg-white px-5 py-3 font-semibold text-[#286B50] shadow-sm transition-colors hover:bg-[#E8F1EB]"
                    >
                        <UserRound size={20} />
                        Mi cuenta
                    </Link>
                </div>

                {/* Formulario para publicar */}
                {comprobandoSesion ? (
                    <p className="text-sm text-gray-500">
                        Comprobando sesión...
                    </p>
                ) : usuarioAutenticado ? (
                <form
                    onSubmit={publicar}
                    className="mt-6 space-y-4 rounded-2xl border border-[#DDE7DF] bg-white p-6 shadow-sm"
                >
                    <label
                        htmlFor="añadirPublicacion"
                        className="block text-sm font-semibold"
                    >
                        ¿Que quieres compartir?
                    </label>

                    <textarea
                        id="añadirPublicacion"
                        value={texto}
                        onChange={(e) => setTexto(e.target.value)}
                        rows={4}
                        maxLength={2000}
                        className="w-full rounded-lg border border-[#DDE7DF] px-4 py-3 outline-none focus:border-[#286B50] focus:ring-2 focus:ring-[#286B50]/20"
                    />

                    <button
                        type="submit"
                        className="w-full rounded-lg bg-[#286B50] py-3 font-semibold text-white transition-colors hover:bg-[#173D32] focus:outline-none focus:ring-2 focus:ring-[#286B50] focus:ring-offset-2"
                    >
                        Publicar
                    </button>
                </form>
                    ) : (
                        <div className="rounded-xl border border-gray-200 p-4">
                            <p className="text-gray-600">
                                Inicia sesión para compartir una publicación con la comunidad.
                            </p>

                            <Link
                                href="/login"
                                className="mt-3 inline-block rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-700"
                            >
                                Iniciar sesión
                            </Link>
                        </div>
                    )}
                {/* Lista de publicaciones */}
                <section className="mt-10">
                    <h2 className="mb-6 text-2xl font-bold text-[#173D32]">
                        Publicaciones recientes
                    </h2>

                    {cargando ? (
                        <p className="text-[#53675C]">
                            Cargando publicaciones...
                        </p>
                    ) : publicaciones.length === 0 ? (
                        <p className="text-[#53675C]">
                            Todavía no hay publicaciones. ¡Sé la primera persona en compartir algo!
                        </p>
                    ) : (
                        publicaciones.map((publicacion) => (
                            <article
                                key={publicacion.id}
                                className="mt-4 rounded-2xl border border-[#DDE7DF] bg-white p-6 shadow-sm"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E8F1EB] font-bold text-[#286B50]">
                                        {publicacion.author.charAt(0).toUpperCase()}
                                    </div>

                                    <div>
                                        <h3 className="font-bold text-[#173D32]">
                                            {publicacion.author}
                                        </h3>

                                        <span className="text-sm text-[#83A995]">
                                            {new Date(publicacion.createdAt).toLocaleString("es-ES", {
                                                dateStyle: "short",
                                                timeStyle: "short"
                                            })}
                                        </span>
                                    </div>
                                </div>

                                <p className="mt-4 whitespace-pre-wrap leading-7 text-[#53675C]">
                                    {publicacion.content}
                                </p>

                                {/* Likes y comentarios */}
                                <div className="mt-5 flex justify-end gap-3">
                                    <button
                                        onClick={() =>{if (!usuarioAutenticado) {
                                            router.push("/login");
                                            return;
                                        } }}
                                        type="button"
                                        className="flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold text-[#286B50] transition-colors hover:bg-[#E8F1EB]"
                                    >
                                        <Heart
                                            size={16}
                                            strokeWidth={1.5}
                                            fill={publicacion.likedByMe ? "#286B50" : "none"}
                                            color={publicacion.likedByMe ? "#286B50" : "currentColor"}
                                        />
                                        {publicacion.likesCount} Me gusta
                                    </button>

                                    <button
                                        onClick={() => mostrarComentarios(publicacion.id)}
                                        type="button"
                                        className="flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold text-[#286B50] transition-colors hover:bg-[#E8F1EB]"
                                    >
                                        <MessageCircle size={16} strokeWidth={1.5} />
                                        Comentar ({publicacion.comments.length})
                                    </button>
                                </div>

                                {/* Formulario de comentarios */}
                                {comentariosAbiertos.includes(publicacion.id) && (
                                    <div className="mt-4">
                                        {usuarioAutenticado ? (
                                            <>
                                                <input
                                                    value={textoComentario[publicacion.id] || ""}
                                                    onChange={(e) =>
                                                        setTextoComentario((actuales) => ({
                                                            ...actuales,
                                                            [publicacion.id]: e.target.value
                                                        }))
                                                    }
                                                    type="text"
                                                    maxLength={1000}
                                                    placeholder="Escribe un comentario..."
                                                    className="w-full rounded-lg border border-[#DDE7DF] px-4 py-3 outline-none focus:border-[#286B50] focus:ring-2 focus:ring-[#286B50]/20"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() => añadirComentario(publicacion.id)}
                                                    className="mt-3 rounded-lg bg-[#286B50] px-5 py-2 text-sm font-semibold text-white hover:bg-[#173D32]"
                                                >
                                                    Enviar
                                                </button>
                                            </>
                                        ) : (
                                            <p className="text-sm text-gray-600">
                                                <Link
                                                    href="/login"
                                                    className="font-semibold text-[#286B50] underline"
                                                >
                                                    Inicia sesión
                                                </Link>{" "}
                                                para dejar un comentario.
                                            </p>
                                        )}
                                    </div>
                                )}

                                {/* Comentarios existentes */}
                                {publicacion.comments.map((comentario) => (
                                    <div
                                        key={comentario.id}
                                        className="mt-3 rounded-lg bg-[#F7F9F7] p-3"
                                    >
                                        <p className="font-semibold text-sm text-[#173D32]">
                                            {comentario.author}
                                        </p>

                                        <p className="mt-1 text-sm text-[#53675C]">
                                            {comentario.content}
                                        </p>
                                    </div>
                                ))}
                            </article>
                        ))
                    )}
                </section>
            </div>
        </main>
    );
}
