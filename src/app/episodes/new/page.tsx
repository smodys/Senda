"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../../../lib/api";
export default function NewEpisode() {
  const [sintomas, setSintomas] = useState<number[]>([]);
  const [sintomasDisponibles, setSintomasDisponibles] = useState<
    { id: number; name: string }[] >([]);
  const [factores, setFactores] = useState<number[]>([]);
  const [factoresDisponibles, setFactoresDisponibles] = useState<
    { id: number; name: string; category: string }[]>([]);
    const [fecha, setFecha] = useState("");
    const [horaInicio, setHoraInicio] = useState("");
    const [horaFin, setHoraFin] = useState("");
    const [intensidad, setIntensidad] = useState("");
    const [ubicacion, setUbicacion] = useState("");
    const [notas, setNotas] = useState("");
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");
    const router = useRouter();
    const [comprobandoSesion, setComprobandoSesion] = useState(true);
    useEffect(() => {
    async function inicializarPagina() {
            try {
                // Comprobar si existe una sesión válida
                await apiFetch("/api/auth/me");

                // Si hay sesión, cargar síntomas y factores
                const [dataSintomas, dataFactores] = await Promise.all([
                    apiFetch("/api/symptoms"),
                    apiFetch("/api/factors")
                ]);

                setSintomasDisponibles(dataSintomas.symptoms);
                setFactoresDisponibles(dataFactores.factors);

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
                        : "No se pudo cargar el formulario"
                );
            } finally {
                setComprobandoSesion(false);
            }
        }

        inicializarPagina();
    }, [router]);

    function cambiarSintoma(id: number) {
        if (sintomas.includes(id)) {
            setSintomas(sintomas.filter(s => s !== id));
        } else {
            setSintomas([...sintomas, id]);
        }
    }

    function cambiarFactor(id: number) {
        if (factores.includes(id)) {
            setFactores(factores.filter(f => f !== id));
        } else {
            setFactores([...factores, id]);
        }
    }
    
    async function handleSubmit(e:React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();

        setGuardando(true);
        setError("");

        try {
            await apiFetch("/api/episodes", {
                method: "POST",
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

            router.push("/episodes");
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "No se pudo guardar el episodio"
            );
        } finally {
            setGuardando(false);
        }
    }
    if (comprobandoSesion) {
        return <p className="p-8">Comprobando sesión...</p>;
    }
    return (
    <main className="min-h-screen bg-[#F7F9F7] px-6 py-12 text-[#173D32]">
        <div className="mx-auto max-w-2xl">
            <h1 className="mb-8 text-3xl font-bold tracking-tight text-[#173D32] sm:text-4xl">Registro de un nuevo episodio</h1>
            <form onSubmit={handleSubmit}>
                <div className="mb-6 space-y-2">
                    <label htmlFor="fecha" className="block text-sm font-semibold">
                        Fecha del episodio
                    </label>
                    <input value={fecha} onChange={(e) => setFecha(e.target.value)} id="fecha" type="date" className="w-full rounded-lg border border-[#DDE7DF] px-4 py-3 outline-none focus:border-[#286B50] focus:ring-2 focus:ring-[#286B50]/20"/>
                    <label htmlFor="horaInicio"className="block text-sm font-semibold">
                        Hora de inicio
                    </label>
                    <input onChange={(e) => setHoraInicio(e.target.value)} value={horaInicio} id="horaInicio" type="time" className="w-full rounded-lg border border-[#DDE7DF] px-4 py-3 outline-none focus:border-[#286B50] focus:ring-2 focus:ring-[#286B50]/20"/>
                    <label htmlFor="horaFin" className="block text-sm font-semibold">
                        Hora de fin
                    </label>
                    <input value={horaFin} onChange={(e) => setHoraFin(e.target.value)} id="horaFin" type="time" className="w-full rounded-lg border border-[#DDE7DF] px-4 py-3 outline-none focus:border-[#286B50] focus:ring-2 focus:ring-[#286B50]/20"/>
                     <label htmlFor="intensidad" className="block text-sm font-semibold">
                        Intensidad
                    </label>
                    <input onChange={(e) => setIntensidad(e.target.value)} value={intensidad} id="intensidad" type="number" min={1} max={10} step={1} className="w-full rounded-lg border border-[#DDE7DF] px-4 py-3 outline-none focus:border-[#286B50] focus:ring-2 focus:ring-[#286B50]/20"/>
                    <label htmlFor="ubicacion">Ubicación del dolor</label>
                    <input type="text"id="ubicacion"value={ubicacion} onChange={(e) => setUbicacion(e.target.value)}/>
                    <div className="flex flex-col gap-3">
                        <label className="block text-sm font-semibold">
                            Síntomas asociados
                        </label>

                        {sintomasDisponibles.map((sintoma) => (
                            <label
                                key={sintoma.id}
                                className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#DDE7DF] bg-white p-3 transition-colors hover:bg-[#E8F1EB]"
                            >
                                <input
                                    type="checkbox"
                                    className="h-5 w-5 cursor-pointer accent-[#286B50]"
                                    checked={sintomas.includes(sintoma.id)}
                                    onChange={() => cambiarSintoma(sintoma.id)}
                                />

                                {sintoma.name}
                            </label>
                        ))}

                        <p>
                            Síntomas seleccionados: {sintomas.length}
                        </p>
                    </div>
                    <div className="flex flex-col gap-3">
                        <label className="block text-sm font-semibold">
                            Factores asociados
                        </label>

                        {Array.from(new Set(factoresDisponibles.map(f => f.category))).map(categoria => (
                            <div key={categoria} className="space-y-2">
                                <h3 className="font-semibold text-sm text-[#286B50]">
                                    {categoria}
                                </h3>

                                {factoresDisponibles
                                    .filter(factor => factor.category === categoria)
                                    .map(factor => (
                                        <label
                                            key={factor.id}
                                            className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#DDE7DF] bg-white p-3 transition-colors hover:bg-[#E8F1EB]"
                                        >
                                            <input
                                                type="checkbox"
                                                className="h-5 w-5 accent-[#286B50]"
                                                checked={factores.includes(factor.id)}
                                                onChange={() => cambiarFactor(factor.id)}
                                            />

                                            {factor.name}
                                        </label>
                                    ))}
                            </div>
                        ))}

                        <p>Factores seleccionados: {factores.length}</p>
                    </div>

                </div>
                <label htmlFor="notas">Notas adicionales</label>
                <textarea id="notas" value={notas} onChange={(e) => setNotas(e.target.value)} />
                {error && (
                    <p className="text-sm text-red-600">
                        {error}
                    </p>
                )}
                <button type="submit"disabled={guardando}className="w-full rounded-lg bg-[#286B50] px-4 py-3 font-semibold text-white hover:bg-[#20563F] disabled:opacity-50">
                    {guardando ? "Guardando..." : "Guardar episodio"}
                </button>
            </form>
        </div>
    </main>
  );
}