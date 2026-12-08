import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { obtenerNota } from "@/lib/notas";
import { requerirUsuario } from "@/lib/auth";

async function Detalle({
  params,
}: {
  params: PageProps<"/notas/[id]">["params"];
}) {
  const usuario = await requerirUsuario();
  const { id } = await params;
  const nota = await obtenerNota(usuario.id, Number(id));
  if (!nota) {
    notFound();
  }
  return (
    <>
      <h1 className="text-3xl font-bold">{nota.titulo}</h1>
      <p className="mt-2">{nota.contenido}</p>
      <p className="mt-2 text-sm text-zinc-500">
        {nota.creadaEn.toLocaleDateString("es-MX", {
          day: "numeric",
          month: "long",
          year: "numeric",
          timeZone: "America/Mexico_City",
        })}
      </p>
      {nota.latitud != null && nota.longitud != null && (
        <a
          href={`https://www.google.com/maps?q=${nota.latitud},${nota.longitud}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-block text-sm text-blue-500 underline"
        >
          Ver ubicación en el mapa ({nota.latitud.toFixed(5)}, {nota.longitud.toFixed(5)})
        </a>
      )}
      <div className="mt-4 flex flex-wrap gap-3">
        <Link href={`/notas/${nota.id}/editar`} className="rounded border px-4 py-2">
          Editar
        </Link>
        <Link
          href={`/notas/${nota.id}/borrar`}
          className="rounded border border-red-500 px-4 py-2 text-red-500"
        >
          Borrar
        </Link>
      </div>
    </>
  );
}

export default function NotaPage({ params }: PageProps<"/notas/[id]">) {
  return (
    <main className="break-words p-4 md:p-8">
      <Suspense fallback={<p>Cargando nota...</p>}>
        <Detalle params={params} />
      </Suspense>
    </main>
  );
}
