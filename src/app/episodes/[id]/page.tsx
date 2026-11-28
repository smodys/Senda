
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { apiFetch } from "../../../lib/api";

type Episode = {
    id: number;
    date: string;
    startTime: string;
    endTime: string | null;
    intensity: number;
    location: string;
    notes: string | null;
    symptoms: {
        symptom: {
            id: number;
            name: string;
        };
    }[];
    factors: {
        factor: {
            id: number;
            name: string;
            category: string;
        };
    }[];
};

function formatDate(date: string) {
    return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString(
        "es-ES",
        {
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );
}

function formatTime(time: string | null) {
    if (!time) return null;

    if (time.includes("T")) {
        return time.split("T")[1].slice(0, 5);
    }

    return time.slice(0, 5);
}

export default function EpisodeDetailPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id;

    const [episodio, setEpisodio] = useState<Episode | null>(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    async function eliminarEpisodio() {
    const confirmar = window.confirm(
            "¿Estás seguro de que quieres eliminar este episodio?"
        );

        if (!confirmar) return;

        try {
            await apiFetch(`/api/episodes/${id}`, {
                method: "DELETE"
            });

            router.push("/episodes");
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "No se pudo eliminar el episodio"
            );
        }
    }

    useEffect(() => {
        async function cargarEpisodio() {
            try {
                await apiFetch("/api/auth/me");

                const data = await apiFetch(`/api/episodes/${id}`);

                setEpisodio(data.episode);
            } catch (error) {
                if (
                    error instanceof Error &&
                    error.message.toLowerCase().includes("sesión")
                ) {
                    router.replace("/login");
                    return;
                }

                setError(
                    error instanceof Error
                        ? error.message
                        : "No se pudo cargar el episodio"
                );
            } finally {
                setCargando(false);
            }
        }

        if (id) {
            cargarEpisodio();
        }
    }, [id, router]);

    if (cargando) {
        return (
            <main className="min-h-screen bg-[#F7F9F7] p-8 text-[#173D32]">
                Cargando episodio...
            </main>
        );
    }

    if (error || !episodio) {
        return (
            <main className="min-h-screen bg-[#F7F9F7] px-6 py-12 text-[#173D32]">
                <div className="mx-auto max-w-3xl rounded-2xl bg-white p-8">
                    <p className="text-red-600">
                        {error || "No se ha encontrado el episodio"}
                    </p>

                    <Link
                        href="/episodes"
                        className="mt-6 inline-block font-semibold text-[#286B50] hover:underline"
                    >
                        ← Volver al historial
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-[#F7F9F7] px-6 py-12 text-[#173D32]">
            <div className="mx-auto max-w-3xl">

                <Link
                    href="/episodes"
                    className="text-sm font-semibold text-[#286B50] hover:underline"
                >
                    ← Volver al historial
                </Link>

                <div className="mt-8 rounded-2xl border border-[#DDE7DF] bg-white p-6 shadow-sm sm:p-8">

                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div>
                            <p className="text-sm font-medium capitalize text-[#648075]">
                                {formatDate(episodio.date)}
                            </p>

                            <h1 className="mt-2 text-3xl font-bold">
                                {episodio.location}
                            </h1>
                        </div>

                        <div className="rounded-xl bg-[#E8F1EB] px-5 py-3 text-center">
                            <p className="text-xs font-medium text-[#648075]">
                                Intensidad
                            </p>
                            <p className="text-3xl font-bold text-[#286B50]">
                                {episodio.intensity}/10
                            </p>
                        </div>
                    </div>

                    <div className="mt-8 border-t border-[#E8EEE9] pt-6">
                        <h2 className="text-lg font-semibold">
                            Horario
                        </h2>

                        <p className="mt-3 text-[#648075]">
                            Hora de inicio: {formatTime(episodio.startTime)}
                        </p>

                        <p className="mt-2 text-[#648075]">
                            Hora de fin: {formatTime(episodio.endTime) || "No indicada"}
                        </p>
                    </div>

                    <div className="mt-8 border-t border-[#E8EEE9] pt-6">
                        <h2 className="text-lg font-semibold">
                            Síntomas asociados
                        </h2>

                        {episodio.symptoms.length > 0 ? (
                            <div className="mt-3 flex flex-wrap gap-2">
                                {episodio.symptoms.map(({ symptom }) => (
                                    <span
                                        key={symptom.id}
                                        className="rounded-full bg-[#E8F1EB] px-3 py-2 text-sm text-[#286B50]"
                                    >
                                        {symptom.name}
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <p className="mt-3 text-sm text-[#8A9B92]">
                                No se registraron síntomas.
                            </p>
                        )}
                    </div>

                    <div className="mt-8 border-t border-[#E8EEE9] pt-6">
                        <h2 className="text-lg font-semibold">
                            Factores asociados
                        </h2>

                        {episodio.factors.length > 0 ? (
                            <div className="mt-3 flex flex-wrap gap-2">
                                {episodio.factors.map(({ factor }) => (
                                    <span
                                        key={factor.id}
                                        className="rounded-full bg-[#F1F3E9] px-3 py-2 text-sm text-[#667044]"
                                    >
                                        {factor.name}
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <p className="mt-3 text-sm text-[#8A9B92]">
                                No se registraron factores.
                            </p>
                        )}
                    </div>

                    {episodio.notes && (
                        <div className="mt-8 border-t border-[#E8EEE9] pt-6">
                            <h2 className="text-lg font-semibold">
                                Notas adicionales
                            </h2>

                            <p className="mt-3 whitespace-pre-wrap text-[#648075]">
                                {episodio.notes}
                            </p>
                        </div>
                    )}
                    <div className="mt-8 flex flex-wrap gap-3 border-t border-[#E8EEE9] pt-6">
                        <Link
                            href={`/episodes/${id}/edit`}
                            className="rounded-xl bg-[#286B50] px-5 py-3 font-semibold text-white hover:bg-[#20563F]"
                        >
                            Editar episodio
                        </Link>

                        <button
                            type="button"
                            onClick={eliminarEpisodio}
                            className="rounded-xl border border-red-200 px-5 py-3 font-semibold text-red-600 hover:bg-red-50"
                        >
                            Eliminar episodio
                        </button>
                    </div>
                </div>
            </div>
        </main>
    );
}
