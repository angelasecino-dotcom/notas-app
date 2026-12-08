import { Suspense } from "react";
import { notFound } from "next/navigation";
import { obtenerNota } from "@/lib/notas";
import { requerirUsuario } from "@/lib/auth";
import { FormularioEditarNota } from "@/components/FormularioEditarNota";

async function FormularioEditar({
  params,
}: {
  params: PageProps<"/notas/[id]/editar">["params"];
}) {
  const usuario = await requerirUsuario();
  const { id } = await params;
  const nota = await obtenerNota(usuario.id, Number(id));
  if (!nota) {
    notFound();
  }

  return (
    <FormularioEditarNota
      key={nota.id}
      nota={{ id: nota.id, titulo: nota.titulo, contenido: nota.contenido }}
    />
  );
}

export default function EditarNotaPage({
  params,
}: PageProps<"/notas/[id]/editar">) {
  return (
    <main className="p-4 md:p-8">
      <h1 className="text-3xl font-bold">Editar nota</h1>
      <Suspense fallback={<p className="mt-4">Cargando nota...</p>}>
        <FormularioEditar params={params} />
      </Suspense>
    </main>
  );
}
