
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "../../lib/api";

type Symptom = {
    id: number;
    name: string;
};

type Factor = {
    id: number;
    name: string;
    category: string;
};

type Episode = {
    id: number;
    date: string;
    startTime: string;
    endTime: string | null;
    intensity: number;
    location: string;
    notes: string | null;
    symptoms: {
        symptom: Symptom;
    }[];
    factors: {
        factor: Factor;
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

    // Prisma puede devolver la hora como una cadena ISO.
    if (time.includes("T")) {
        return time.split("T")[1].slice(0, 5);
    }

    return time.slice(0, 5);
}

export default function EpisodesPage() {
    const router = useRouter();

    const [episodios, setEpisodios] = useState<Episode[]>([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function cargarEpisodios() {
            try {
                await apiFetch("/api/auth/me");

                const data = await apiFetch("/api/episodes");

                setEpisodios(data.episodes);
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
                        : "No se pudieron cargar los episodios"
                );
            } finally {
                setCargando(false);
            }
        }

        cargarEpisodios();
    }, [router]);

    if (cargando) {
        return (
            <main className="min-h-screen bg-[#F7F9F7] p-8 text-[#173D32]">
                Cargando episodios...
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-[#F7F9F7] px-6 py-12 text-[#173D32]">
            <div className="mx-auto max-w-5xl">

                <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                            Historial de episodios
                        </h1>
                        <p className="mt-2 text-[#648075]">
                            Consulta los episodios que has registrado.
                        </p>
                    </div>

                    <Link
                        href="/episodes/new"
                        className="rounded-xl bg-[#286B50] px-5 py-3 text-center font-semibold text-white transition-colors hover:bg-[#20563F]"
                    >
                        + Nuevo episodio
                    </Link>
                </div>

                {error && (
                    <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
                        {error}
                    </div>
                )}

                {!error && episodios.length === 0 && (
                    <div className="rounded-2xl border border-[#DDE7DF] bg-white px-6 py-16 text-center shadow-sm">
                        <h2 className="text-xl font-semibold">
                            Todavía no tienes episodios registrados
                        </h2>

                        <p className="mt-3 text-[#648075]">
                            Cuando registres un episodio, aparecerá aquí.
                        </p>

                        <Link
                            href="/episodes/new"
                            className="mt-6 inline-block rounded-xl bg-[#286B50] px-5 py-3 font-semibold text-white hover:bg-[#20563F]"
                        >
                            Registrar primer episodio
                        </Link>
                    </div>
                )}

                <div className="space-y-5">
                    {episodios.map((episodio) => (
                        <Link
                            key={episodio.id}
                            href={`/episodes/${episodio.id}`}
                            className="block rounded-2xl border border-[#DDE7DF] bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"                        >
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                                <div>
                                    <p className="text-sm font-medium capitalize text-[#648075]">
                                        {formatDate(episodio.date)}
                                    </p>

                                    <h2 className="mt-1 text-xl font-bold">
                                        {episodio.location}
                                    </h2>

                                    <p className="mt-2 text-sm text-[#648075]">
                                        Inicio: {formatTime(episodio.startTime)}
                                        {episodio.endTime && (
                                            <> · Fin: {formatTime(episodio.endTime)}</>
                                        )}
                                    </p>
                                </div>

                                <div className="rounded-xl bg-[#E8F1EB] px-4 py-3 text-center">
                                    <p className="text-xs font-medium text-[#648075]">
                                        Intensidad
                                    </p>
                                    <p className="text-2xl font-bold text-[#286B50]">
                                        {episodio.intensity}/10
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 grid gap-5 sm:grid-cols-2">
                                <div>
                                    <h3 className="mb-2 text-sm font-semibold">
                                        Síntomas asociados
                                    </h3>

                                    {episodio.symptoms.length > 0 ? (
                                        <div className="flex flex-wrap gap-2">
                                            {episodio.symptoms.map(({ symptom }) => (
                                                <span
                                                    key={symptom.id}
                                                    className="rounded-full bg-[#E8F1EB] px-3 py-1 text-sm text-[#286B50]"
                                                >
                                                    {symptom.name}
                                                </span>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-[#8A9B92]">
                                            Sin síntomas registrados
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <h3 className="mb-2 text-sm font-semibold">
                                        Factores asociados
                                    </h3>

                                    {episodio.factors.length > 0 ? (
                                        <div className="flex flex-wrap gap-2">
                                            {episodio.factors.map(({ factor }) => (
                                                <span
                                                    key={factor.id}
                                                    className="rounded-full bg-[#F1F3E9] px-3 py-1 text-sm text-[#667044]"
                                                >
                                                    {factor.name}
                                                </span>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-[#8A9B92]">
                                            Sin factores registrados
                                        </p>
                                    )}
                                </div>
                            </div>

                            {episodio.notes && (
                                <div className="mt-5 border-t border-[#E8EEE9] pt-4">
                                    <h3 className="mb-2 text-sm font-semibold">
                                        Notas
                                    </h3>
                                    <p className="whitespace-pre-wrap text-sm text-[#648075]">
                                        {episodio.notes}
                                    </p>
                                </div>
                            )}
                        </Link>
                    ))}
                </div>

                <div className="mt-10">
                    <Link
                        href="/dashboard"
                        className="text-sm font-semibold text-[#286B50] hover:underline"
                    >
                        ← Volver al dashboard
                    </Link>
                </div>
            </div>
        </main>
    );
}
