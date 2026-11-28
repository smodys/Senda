"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch } from "../../lib/api";
export default function Dashboard() {
  const [usuario, setUsuario] = useState<{
      id: number;
      name: string;
      username: string;
      email: string;
  } | null>(null);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [episodios, setEpisodios] = useState<any[]>([]);
  const hoy = new Date();
  const episodiosEsteMes = episodios.filter((episodio) => {
      const fecha = new Date(episodio.date.slice(0, 10) + "T00:00:00");
      return (
          fecha.getMonth() === hoy.getMonth() &&
          fecha.getFullYear() === hoy.getFullYear()
      );
  });

  const intensidadMedia = episodiosEsteMes.length > 0
      ? (
          episodiosEsteMes.reduce(
              (total, episodio) => total + episodio.intensity,
              0
          ) / episodiosEsteMes.length
      ).toFixed(1)
      : "0";
      const ultimos7Dias = Array.from({ length: 7 }, (_, index) => {
      const fecha = new Date();
      fecha.setDate(fecha.getDate() - (6 - index));

      const fechaTexto = [
          fecha.getFullYear(),
          String(fecha.getMonth() + 1).padStart(2, "0"),
          String(fecha.getDate()).padStart(2, "0")
      ].join("-");

      const cantidad = episodios.filter((episodio) => {
          return episodio.date.slice(0, 10) === fechaTexto;
      }).length;

      return {
          fecha: fechaTexto,
          dia: ["D", "L", "M", "X", "J", "V", "S"][fecha.getDay()],
          cantidad
      };
  });
  useEffect(() => {
      async function cargarUsuario() {
          try {
              const data = await apiFetch("/api/auth/me");
              setUsuario(data.user);
              const episodiosData = await apiFetch("/api/episodes");
              setEpisodios(episodiosData.episodes);
          } catch (error) {
              setError(
                  error instanceof Error
                      ? error.message
                      : "No se pudo cargar el usuario"
              );
          } finally {
              setCargando(false);
          }
      }

      cargarUsuario();
  }, []);
  async function cerrarSesion() {
      try {
          await apiFetch("/api/auth/logout", {
              method: "POST"
          });

          setUsuario(null);
          window.location.href = "/login";
      } catch (error) {
          setError(
              error instanceof Error
                  ? error.message
                  : "No se pudo cerrar sesión"
          );
      }
  }
  return (
    <main className="min-h-screen bg-[#F7F9F7] text-[#173D32]">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <a href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#286B50] text-lg font-bold text-white">
                S
            </div>
            <span className="text-xl font-bold tracking-tight">
                Senda
            </span>
        </a>

        <div className="flex flex-wrap items-center gap-3">
            <Link
                href="/episodes"
                className="rounded-lg border border-[#DDE7DF] px-4 py-2 text-sm font-semibold hover:bg-[#E8F1EB]"
            >
                Historial
            </Link>

            <Link
                href="/community"
                className="rounded-lg border border-[#DDE7DF] px-4 py-2 text-sm font-semibold hover:bg-[#E8F1EB]"
            >
                Comunidad
            </Link>

            <button
                onClick={cerrarSesion}
                className="rounded-lg border border-[#DDE7DF] px-4 py-2 text-sm font-semibold hover:bg-[#E8F1EB]"
            >
                Cerrar sesión
            </button>
        </div>
    </nav>
      <section className="mx-auto max-w-7xl px-6 py-12">
     <h1 className="text-3xl font-bold">Resumen</h1>
     <h2>{cargando
        ? "Cargando..."
        : usuario
            ? `¡Bienvenido, ${usuario.name}!`
            : "¡Bienvenido!"}</h2>
            {error && <p className="text-red-600">{error}</p>}
     <p className="mt-3 text-[#53675C]">Registra tus migrañas, sus posibles patrones y conecta con personas que están pasando por lo mismo que tú.</p>
     </section>
     <section className="mx-auto max-w-7xl px-6 pb-12">
     <div>
          
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-[#E8F1EB] p-5">
                <p className="text-xs font-medium text-[#53675C]">
                  Episodios este mes
                </p>
                <p className="mt-3 text-3xl font-bold text-[#286B50]">
                  {episodiosEsteMes.length.toString().padStart(2, "0")}
                </p>
                <p className="mt-1 text-xs text-[#83A995]">
                  Episodios registrados este mes
                </p>
              </div>

              <div className="rounded-2xl bg-[#F1F5F2] p-5">
                <p className="text-xs font-medium text-[#53675C]">
                  Intensidad media
                </p>
                <p className="mt-3 text-3xl font-bold text-[#53675C]">
                  {intensidadMedia}<span className="text-sm">/10</span>
                </p>
                <p className="mt-1 text-xs text-[#83A995]">
                  Media de intensidad este mes
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-[#DDE7DF] p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">
                  Frecuencia
                </p>
                <span className="text-xs text-[#83A995]">
                  Últimos 7 días
                </span>
              </div>

              <div className="mt-7 flex h-40 items-end justify-between gap-3">
                {ultimos7Dias.map((dia, index) => (
                  <div
                    key={index}
                    className="flex flex-1 flex-col items-center gap-2"
                  >
                    <div
                      className="w-full rounded-t-lg bg-[#83A995]"
                      style={{
                        height: `${dia.cantidad === 0
                            ? 0
                            : Math.max(
                                10,
                                (dia.cantidad / Math.max(
                                    ...ultimos7Dias.map((d) => d.cantidad),
                                    1
                                )) * 100
                            )}%`,
                        minHeight: dia.cantidad > 0 ? "8px" : "0px"
                    }}
                    />
                    <span className="text-[10px] text-[#83A995]">
                        {dia.dia}
                    </span>
                    <span className="text-[10px] text-[#286B50]">
                      {dia.cantidad}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            
              <Link href="/episodes/new" className="text-sm font-semibold">
              <div className="mt-5 flex items-center gap-3 rounded-xl bg-[#F1F5F2] p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#286B50]">
                +
              </span>
              <div>
                  Registra nuevo episodio
                <p className="text-xs text-[#83A995]">
                  Guarda tus síntomas y hábitos
                </p>
              </div>
              </div>
              </Link>
          </div>
       
      </section>
    </main>    

  );
}
