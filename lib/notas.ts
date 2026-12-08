import { and, eq, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { notas } from "@/db/schema";

export type Nota = typeof notas.$inferSelect;

function escaparLike(texto: string) {
  return texto.replace(/[\\%_]/g, (c) => `\\${c}`);
}

export async function obtenerNotas(usuarioId: number, busqueda = ""): Promise<Nota[]> {
  const q = busqueda.trim();
  const base = and(eq(notas.usuarioId, usuarioId), eq(notas.archivada, false));
  const patron = `%${escaparLike(q)}%`;
  const filtro = q
    ? and(base, or(ilike(notas.titulo, patron), ilike(notas.contenido, patron)))
    : base;
  return db.select().from(notas).where(filtro).orderBy(notas.id);
}

export async function obtenerNota(usuarioId: number, id: number): Promise<Nota | undefined> {
  if (!Number.isInteger(id)) return undefined;
  const [nota] = await db
    .select()
    .from(notas)
    .where(and(eq(notas.id, id), eq(notas.usuarioId, usuarioId)));
  return nota;
}

export async function crearNota(datos: {
  usuarioId: number;
  titulo: string;
  contenido: string;
  latitud?: number;
  longitud?: number;
}) {
  await db.insert(notas).values(datos);
}

export async function actualizarNota(
  usuarioId: number,
  id: number,
  datos: { titulo: string; contenido: string },
) {
  await db
    .update(notas)
    .set(datos)
    .where(and(eq(notas.id, id), eq(notas.usuarioId, usuarioId)));
}

export async function borrarNota(usuarioId: number, id: number) {
  await db.delete(notas).where(and(eq(notas.id, id), eq(notas.usuarioId, usuarioId)));
}
