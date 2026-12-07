"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { crearNota, actualizarNota, borrarNota } from "@/lib/notas";

const esquemaNota = z.object({
  titulo: z.string().trim().min(1, "El título es obligatorio").max(255),
  contenido: z.string().trim().min(1, "El contenido es obligatorio"),
});

const esquemaId = z.coerce.number().int().positive();

// Campo vacío = sin ubicación; si trae número, debe estar en rango
const coordenada = (min: number, max: number) =>
  z.preprocess(
    (v) => (v === "" || v === null ? undefined : v),
    z.coerce.number().min(min).max(max).optional(),
  );

const esquemaUbicacion = z.object({
  latitud: coordenada(-90, 90),
  longitud: coordenada(-180, 180),
});

export type EstadoFormulario = {
  error: string | null;
  valores?: { titulo: string; contenido: string };
};

export async function crearNotaAction(
  _estado: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const valores = {
    titulo: String(formData.get("titulo") ?? ""),
    contenido: String(formData.get("contenido") ?? ""),
  };
  const resultado = esquemaNota.safeParse(valores);
  if (!resultado.success) {
    return { error: resultado.error.issues[0].message, valores };
  }
  const ubicacion = esquemaUbicacion.safeParse({
    latitud: formData.get("latitud"),
    longitud: formData.get("longitud"),
  });
  if (!ubicacion.success) {
    return { error: "La ubicación no es válida", valores };
  }
  await crearNota({ ...resultado.data, ...ubicacion.data });
  revalidatePath("/notas");
  redirect("/notas");
}

export async function editarNotaAction(
  id: number,
  _estado: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const idValido = esquemaId.parse(id);
  const valores = {
    titulo: String(formData.get("titulo") ?? ""),
    contenido: String(formData.get("contenido") ?? ""),
  };
  const resultado = esquemaNota.safeParse(valores);
  if (!resultado.success) {
    return { error: resultado.error.issues[0].message, valores };
  }
  await actualizarNota(idValido, resultado.data);
  revalidatePath("/notas");
  revalidatePath(`/notas/${idValido}`);
  redirect(`/notas/${idValido}`);
}

export async function borrarNotaAction(id: number) {
  const idValido = esquemaId.parse(id);
  await borrarNota(idValido);
  revalidatePath("/notas");
  redirect("/notas");
}