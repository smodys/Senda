
"use client";
import Link from "next/link";
import {useState} from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../../lib/api";
export default function RegisterPage() {
    const [nombre, setNombre] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [username, setUsername] = useState("");
    const [cargando, setCargando] = useState(false);
    const router = useRouter();
    async function registrarUsuario(e: React.SyntheticEvent<HTMLFormElement>) {
        e.preventDefault();
        if (nombre.trim() === "" ||
        username.trim() === "" ||
        email.trim() === "" ||
        password.trim() === "") {
            setError("Todos los campos son obligatorios");
            return;
        }
         if (username.trim().length < 3) {
            setError("El nombre de usuario debe tener al menos 3 caracteres");
            return;
        }
        if (password.length < 8) {
            setError("La contraseña debe tener al menos 8 caracteres");
            return;
        }
        setError("");
        setCargando(true);

        try {
            await apiFetch("/api/auth/register", {
                method: "POST",
                body: JSON.stringify({
                    name: nombre,
                    username,
                    email,
                    password
                })
            });

            router.push("/login");

        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "No se pudo crear la cuenta"
            );
        } finally {
            setCargando(false);
        }
    }
    return (
        <main className="min-h-screen flex items-center justify-center bg-[#F7F9F7] px-4 py-12">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-[#173D32] mb-3">
                        Crear una cuenta en Senda
                    </h1>
                    <p className="text-[#53675C]">
                        Registra tus episodios y conoce mejor tus patrones
                    </p>
                </div>

                <form
                    onSubmit={registrarUsuario}
                    className="bg-white rounded-2xl shadow-lg border border-[#DDE7DF] p-8 space-y-5"
                >
                    <div className="space-y-2">
                        <label htmlFor="nombre" className="block text-sm font-semibold text-[#173D32]">
                            Nombre
                        </label>
                        <input
                            required onChange={(e) => setNombre(e.target.value)} value={nombre} id="nombre" type="text"
                            className="w-full rounded-lg border border-[#DDE7DF] px-4 py-3 outline-none focus:border-[#286B50] focus:ring-2 focus:ring-[#286B50]/20"
                        />
                    </div>
                    <div className="space-y-2">
                    <label htmlFor="username" className="block text-sm font-semibold text-[#173D32]">
                        Nombre de usuario
                    </label>
                    <input required minLength={3} value={username} onChange={(e) => setUsername(e.target.value)} id="username" type="text"  className="w-full rounded-lg border border-[#DDE7DF] px-4 py-3 outline-none focus:border-[#286B50] focus:ring-2 focus:ring-[#286B50]/20"
                    />
                </div>

                    <div className="space-y-2">
                        <label htmlFor="email" className="block text-sm font-semibold text-[#173D32]">
                            Email
                        </label>
                        <input
                            required onChange={(e) => setEmail(e.target.value)} value={email} id="email" type="email"
                            className="w-full rounded-lg border border-[#DDE7DF] px-4 py-3 outline-none focus:border-[#286B50] focus:ring-2 focus:ring-[#286B50]/20"
                        />
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="password" className="block text-sm font-semibold text-[#173D32]">
                            Contraseña
                        </label>
                        <input
                            minLength={8} required onChange={(e) => setPassword(e.target.value)} value={password} id="password" type="password"
                            className="w-full rounded-lg border border-[#DDE7DF] px-4 py-3 outline-none focus:border-[#286B50] focus:ring-2 focus:ring-[#286B50]/20"
                        />
                    </div>

                    {error && (
                        <p className="text-sm text-red-600">{error}</p>
                    )}

                    <button
                        type="submit"
                        disabled={cargando}
                        className="w-full rounded-lg bg-[#286B50] py-3 font-semibold text-white transition-colors hover:bg-[#173D32] focus:outline-none focus:ring-2 focus:ring-[#286B50] focus:ring-offset-2"
                    >
                        {cargando ? "Creando cuenta..." : "Crear cuenta"}
                    </button>                
                    <p>¿Ya tienes una cuenta? <Link href="/login" className="text-[#286B50] font-semibold hover:underline">Inicia sesión</Link></p>
                </form>
            </div>
        </main>
    );
}
