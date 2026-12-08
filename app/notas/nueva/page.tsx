import { Suspense } from "react";
import { requerirUsuario } from "@/lib/auth";
import { FormularioCrearNota } from "@/components/FormularioCrearNota";

async function Contenido() {
  await requerirUsuario();
  return <FormularioCrearNota />;
}

export default function NuevaNotaPage() {
  return (
    <main className="p-4 md:p-8">
      <h1 className="text-3xl font-bold">Nueva nota</h1>
      <Suspense fallback={<p className="mt-4">Cargando...</p>}>
        <Contenido />
      </Suspense>
    </main>
  );
}
