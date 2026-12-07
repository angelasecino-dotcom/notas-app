"use client";

import { useActionState } from "react";
import Link from "next/link";
import { crearNotaAction } from "@/app/notas/actions";
import { BotonUbicacion } from "@/components/BotonUbicacion";

export function FormularioCrearNota() {
  const [estado, accion, pendiente] = useActionState(crearNotaAction, {
    error: null,
  });

  return (
    <form action={accion} className="mt-4 flex max-w-xl flex-col gap-4">
      {estado.error && (
        <p role="alert" className="rounded border border-red-500 p-3 text-red-500">
          {estado.error}
        </p>
      )}
      <input
        name="titulo"
        required
        maxLength={255}
        placeholder="Título"
        defaultValue={estado.valores?.titulo}
        className="rounded border p-2"
      />
      <textarea
        name="contenido"
        required
        rows={5}
        placeholder="Contenido"
        defaultValue={estado.valores?.contenido}
        className="rounded border p-2"
      />
      <BotonUbicacion />
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={pendiente}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {pendiente ? "Guardando..." : "Guardar"}
        </button>
        <Link href="/notas" className="rounded border px-4 py-2">
          Cancelar
        </Link>
      </div>
    </form>
  );
}