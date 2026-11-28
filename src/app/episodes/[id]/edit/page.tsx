
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { apiFetch } from "../../../../lib/api";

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
    symptoms: { symptom: Symptom }[];
    factors: { factor: Factor }[];
};

function getTimeValue(time: string | null) {
    if (!time) return "";

    if (time.includes("T")) {
        return time.split("T")[1].slice(0, 5);
    }

    return time.slice(0, 5);
}

export default function EditEpisodePage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id;

    const [fecha, setFecha] = useState("");
    const [horaInicio, setHoraInicio] = useState("");
    const [horaFin, setHoraFin] = useState("");
    const [intensidad, setIntensidad] = useState("");
    const [ubicacion, setUbicacion] = useState("");
    const [notas, setNotas] = useState("");

    const [sintomasDisponibles, setSintomasDisponibles] = useState<Symptom[]>([]);
    const [factoresDisponibles, setFactoresDisponibles] = useState<Factor[]>([]);

    const [sintomas, setSintomas] = useState<number[]>([]);
    const [factores, setFactores] = useState<number[]>([]);

    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        async function cargarDatos() {
            try {
                await apiFetch("/api/auth/me");

                const [dataEpisodio, dataSintomas, dataFactores] =
                    await Promise.all([
                        apiFetch(`/api/episodes/${id}`),
                        apiFetch("/api/symptoms"),
                        apiFetch("/api/factors")
                    ]);

                const episodio: Episode = dataEpisodio.episode;

                setFecha(episodio.date.slice(0, 10));
                setHoraInicio(getTimeValue(episodio.startTime));
                setHoraFin(getTimeValue(episodio.endTime));
                setIntensidad(String(episodio.intensity));
                setUbicacion(episodio.location);
                setNotas(episodio.notes || "");

                setSintomasDisponibles(dataSintomas.symptoms);
                setFactoresDisponibles(dataFactores.factors);

                setSintomas(
                    episodio.symptoms.map(item => item.symptom.id)
                );

                setFactores(
                    episodio.factors.map(item => item.factor.id)
                );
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
                        : "No se pudieron cargar los datos"
                );
            } finally {
                setCargando(false);
            }
        }

        if (id) {
            cargarDatos();
        }
    }, [id, router]);

    function cambiarSintoma(id: number) {
        setSintomas(actuales =>
            actuales.includes(id)
                ? actuales.filter(s => s !== id)
                : [...actuales, id]
        );
    }

    function cambiarFactor(id: number) {
        setFactores(actuales =>
            actuales.includes(id)
                ? actuales.filter(f => f !== id)
                : [...actuales, id]
        );
    }

    async function guardarCambios(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        setGuardando(true);
        setError("");

        try {
            await apiFetch(`/api/episodes/${id}`, {
                method: "PUT",
                body: JSON.stringify({
                    date: fecha,
                    startTime: horaInicio,
                    endTime: horaFin || undefined,
                    intensity: Number(intensidad),
                    location: ubicacion,
                    notes: notas,
                    symptomIds: sintomas,
                    factorIds: factores
                })
            });

            router.push(`/episodes/${id}`);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "No se pudieron guardar los cambios"
            );
        } finally {
            setGuardando(false);
        }
    }

    if (cargando) {
        return (
            <main className="min-h-screen bg-[#F7F9F7] p-8 text-[#173D32]">
                Cargando episodio...
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-[#F7F9F7] px-6 py-12 text-[#173D32]">
            <div className="mx-auto max-w-2xl">

                <Link
                    href={`/episodes/${id}`}
                    className="text-sm font-semibold text-[#286B50] hover:underline"
                >
                    ← Volver al episodio
                </Link>

                <h1 className="mb-8 mt-6 text-3xl font-bold">
                    Editar episodio
                </h1>

                {error && (
                    <p className="mb-6 rounded-xl bg-red-50 p-4 text-red-600">
                        {error}
                    </p>
                )}

                <form onSubmit={guardarCambios} className="space-y-6">

                    <div>
                        <label htmlFor="fecha" className="mb-2 block text-sm font-semibold">
                            Fecha del episodio
                        </label>
                        <input
                            required
                            id="fecha"
                            type="date"
                            value={fecha}
                            onChange={e => setFecha(e.target.value)}
                            className="w-full rounded-lg border border-[#DDE7DF] bg-white px-4 py-3"
                        />
                    </div>

                    <div>
                        <label htmlFor="horaInicio" className="mb-2 block text-sm font-semibold">
                            Hora de inicio
                        </label>
                        <input
                            required
                            id="horaInicio"
                            type="time"
                            value={horaInicio}
                            onChange={e => setHoraInicio(e.target.value)}
                            className="w-full rounded-lg border border-[#DDE7DF] bg-white px-4 py-3"
                        />
                    </div>

                    <div>
                        <label htmlFor="horaFin" className="mb-2 block text-sm font-semibold">
                            Hora de fin
                        </label>
                        <input
                            id="horaFin"
                            type="time"
                            value={horaFin}
                            onChange={e => setHoraFin(e.target.value)}
                            className="w-full rounded-lg border border-[#DDE7DF] bg-white px-4 py-3"
                        />
                    </div>

                    <div>
                        <label htmlFor="intensidad" className="mb-2 block text-sm font-semibold">
                            Intensidad (1-10)
                        </label>
                        <input
                            required
                            id="intensidad"
                            type="number"
                            min={1}
                            max={10}
                            step={1}
                            value={intensidad}
                            onChange={e => setIntensidad(e.target.value)}
                            className="w-full rounded-lg border border-[#DDE7DF] bg-white px-4 py-3"
                        />
                    </div>

                    <div>
                        <label htmlFor="ubicacion" className="mb-2 block text-sm font-semibold">
                            Ubicación del dolor
                        </label>
                        <input
                            required
                            id="ubicacion"
                            type="text"
                            value={ubicacion}
                            onChange={e => setUbicacion(e.target.value)}
                            className="w-full rounded-lg border border-[#DDE7DF] bg-white px-4 py-3"
                        />
                    </div>

                    <div>
                        <h2 className="mb-3 text-sm font-semibold">
                            Síntomas asociados
                        </h2>

                        <div className="flex flex-col gap-2">
                            {sintomasDisponibles.map(sintoma => (
                                <label
                                    key={sintoma.id}
                                    className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#DDE7DF] bg-white p-3 hover:bg-[#E8F1EB]"
                                >
                                    <input
                                        type="checkbox"
                                        checked={sintomas.includes(sintoma.id)}
                                        onChange={() => cambiarSintoma(sintoma.id)}
                                        className="h-5 w-5 accent-[#286B50]"
                                    />
                                    {sintoma.name}
                                </label>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h2 className="mb-3 text-sm font-semibold">
                            Factores asociados
                        </h2>

                        <div className="flex flex-col gap-4">
                            {Array.from(
                                new Set(factoresDisponibles.map(f => f.category))
                            ).map(categoria => (
                                <div key={categoria}>
                                    <h3 className="mb-2 text-sm font-semibold text-[#286B50]">
                                        {categoria}
                                    </h3>

                                    {factoresDisponibles
                                        .filter(f => f.category === categoria)
                                        .map(factor => (
                                            <label
                                                key={factor.id}
                                                className="mb-2 flex cursor-pointer items-center gap-3 rounded-xl border border-[#DDE7DF] bg-white p-3 hover:bg-[#E8F1EB]"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={factores.includes(factor.id)}
                                                    onChange={() => cambiarFactor(factor.id)}
                                                    className="h-5 w-5 accent-[#286B50]"
                                                />
                                                {factor.name}
                                            </label>
                                        ))}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label htmlFor="notas" className="mb-2 block text-sm font-semibold">
                            Notas adicionales
                        </label>
                        <textarea
                            id="notas"
                            value={notas}
                            onChange={e => setNotas(e.target.value)}
                            rows={4}
                            className="w-full rounded-lg border border-[#DDE7DF] bg-white px-4 py-3"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={guardando}
                        className="w-full rounded-xl bg-[#286B50] px-5 py-3 font-semibold text-white hover:bg-[#20563F] disabled:opacity-50"
                    >
                        {guardando ? "Guardando cambios..." : "Guardar cambios"}
                    </button>
                </form>
            </div>
        </main>
    );
}
