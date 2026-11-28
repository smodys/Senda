"use client";
import { MessageCircle } from "lucide-react";
import { Heart } from "lucide-react";
import {useState} from "react";
export default function Community() {
    const [texto, setTexto] = useState("");
    const [publicaciones, setPublicaciones] = useState<string[]>([]);
    const [likes, setLikes] = useState<{ [index: number]: number }>({});
    const [misLikes, setMisLikes] = useState<number[]>([]);
    const [comentarios, setComentarios] = useState<{ [index: number]: string[] }>({});
    const [comentariosAbiertos, setComentariosAbiertos] = useState<number[]>([]);
    const [textoComentario, setTextoComentario] = useState<{ [index: number]: string }>({});
    function publicar(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();

    if (texto.trim() === "") {
        return;
    }
    setPublicaciones([...publicaciones, texto]);
    setTexto("");
    }
    function darLike(index: number) {
    if (misLikes.includes(index)) {
        setMisLikes(misLikes.filter(i => i !== index));
        setLikes({
            ...likes,
            [index]: likes[index] - 1
        });
    } else {
        setMisLikes([...misLikes, index]);
        setLikes({
            ...likes,
            [index]: (likes[index] || 0) + 1
        });
    }
    }
    function añadirComentario(index: number, comentario: string) {
    if (comentario.trim() === "") {
        return;
    }

    setComentarios({
        ...comentarios,
        [index]: [...(comentarios[index] || []), comentario]
    });
    }   
    function mostrarComentarios(index: number) {
    if (comentariosAbiertos.includes(index)) {
        setComentariosAbiertos(
            comentariosAbiertos.filter(i => i !== index)
        );
    } else {
        setComentariosAbiertos([...comentariosAbiertos, index]);
    }
    }
    return (
    <main className="min-h-screen bg-[#F7F9F7] px-6 py-12 text-[#173D32]">
        <div className="mx-auto max-w-7xl">
             <h1 className="text-4xl font-bold tracking-tight text-[#173D32]">
                Comunidad
            </h1>
            <p className="mt-3 text-[#53675C]"> 
                Comparte tus experiencias y conecta con otras personas.
            </p>
           <form onSubmit={publicar} className="mt-6 space-y-4 rounded-2xl border border-[#DDE7DF] bg-white p-6 shadow-sm">
            <label htmlFor="añadirPublicacion" className="block text-sm font-semibold">
            ¿Que quieres compartir?
            </label>
            <textarea id="añadirPublicacion" value={texto} onChange={(e) => setTexto(e.target.value)} rows={4} className="w-full rounded-lg border border-[#DDE7DF] px-4 py-3 outline-none focus:border-[#286B50] focus:ring-2 focus:ring-[#286B50]/20"/>
             <button type="submit" className="w-full rounded-lg bg-[#286B50] py-3 font-semibold text-white transition-colors hover:bg-[#173D32] focus:outline-none focus:ring-2 focus:ring-[#286B50] focus:ring-offset-2">
                Publicar
            </button>      
            </form>    
            <section className="mt-10">
                <h2 className="mb-6 text-2xl font-bold text-[#173D32]">
                    Publicaciones recientes
                </h2>
                {publicaciones.map((publicacion, index) => (
                <article
                    key={index}
                    className="mt-4 rounded-2xl border border-[#DDE7DF] bg-white p-6 shadow-sm"
                >
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E8F1EB] font-bold text-[#286B50]">
                            U
                        </div>

                        <div>
                            <h3 className="font-bold text-[#173D32]">
                                Usuario de ejemplo
                            </h3>
                            <span className="text-sm text-[#83A995]">
                                Ahora
                            </span>
                        </div>
                    </div>

                    <p className="mt-4 leading-7 text-[#53675C]">
                        {publicacion}
                    </p>

                    <div className="mt-5 flex justify-end gap-3">
                        <button
                            onClick={() => darLike(index)}
                            type="button"
                            className="flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold text-[#286B50] transition-colors hover:bg-[#E8F1EB]"
                        >
                            <Heart size={16} strokeWidth={1.5} fill={misLikes.includes(index) ? "#286B50" : "none"}
                            color={misLikes.includes(index) ? "#286B50" : "currentColor"}/> {likes[index] || 0} Me gusta
                        </button>

                        <button
                            onClick={() => mostrarComentarios(index)}
                            type="button"
                            className="flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold text-[#286B50] transition-colors hover:bg-[#E8F1EB]"
                        >
                            <MessageCircle size={16} strokeWidth={1.5} /> Comentar ({(comentarios[index] || []).length})
                        </button>
                    </div>
                    {comentariosAbiertos.includes(index) && (
                    <div className="mt-4">
                        <input
                            value={textoComentario[index] || ""}
                            onChange={(e) => setTextoComentario({
                                ...textoComentario,
                                [index]: e.target.value
                            })}
                            type="text"
                            placeholder="Escribe un comentario..."
                            className="w-full rounded-lg border border-[#DDE7DF] px-4 py-3 outline-none focus:border-[#286B50] focus:ring-2 focus:ring-[#286B50]/20"
                        />
                        <button
                        type="button"
                        onClick={() => {
                            añadirComentario(index, textoComentario[index] || "");
                            setTextoComentario({
                                ...textoComentario,
                                [index]: ""
                            });
                        }}
                        className="mt-3 rounded-lg bg-[#286B50] px-5 py-2 text-sm font-semibold text-white hover:bg-[#173D32]"
                    >
                        Enviar
                    </button>
                    </div>)}
                    {(comentarios[index] || []).map((comentario, i) => (
                    <div
                        key={i}
                        className="mt-3 rounded-lg bg-[#F7F9F7] p-3"
                    >
                        <p className="text-sm text-[#53675C]">
                            {comentario}
                        </p>
                    </div>
                ))}
                </article>
            ))}
            </section>
        </div>
    </main>
  );
}