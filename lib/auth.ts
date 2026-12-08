import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { sesiones, usuarios } from "@/db/schema";

const COOKIE = "sesion";
const DURACION_MS = 1000 * 60 * 60 * 24 * 7; // 7 días

function derivar(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scrypt(password, salt, 64, (err, clave) => (err ? reject(err) : resolve(clave))),
  );
}

// Guarda "sal:hash"; nunca la contraseña en texto plano
export async function cifrarPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = await derivar(password, salt);
  return `${salt}:${hash.toString("hex")}`;
}

export async function verificarPassword(password: string, guardado: string) {
  const [salt, hashHex] = guardado.split(":");
  const hash = await derivar(password, salt);
  const original = Buffer.from(hashHex, "hex");
  return original.length === hash.length && timingSafeEqual(original, hash);
}

export async function crearSesion(usuarioId: number) {
  const id = randomBytes(32).toString("hex");
  const expiraEn = new Date(Date.now() + DURACION_MS);
  await db.insert(sesiones).values({ id, usuarioId, expiraEn });
  const almacen = await cookies();
  almacen.set(COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiraEn,
  });
}

export async function obtenerUsuarioActual() {
  const almacen = await cookies();
  const id = almacen.get(COOKIE)?.value;
  if (!id) return null;
  const [fila] = await db
    .select({ id: usuarios.id, nombre: usuarios.nombre, email: usuarios.email })
    .from(sesiones)
    .innerJoin(usuarios, eq(sesiones.usuarioId, usuarios.id))
    .where(and(eq(sesiones.id, id), gt(sesiones.expiraEn, new Date())));
  return fila ?? null;
}

// Si no hay sesión, manda a /login
export async function requerirUsuario() {
  const usuario = await obtenerUsuarioActual();
  if (!usuario) redirect("/login");
  return usuario;
}

export async function cerrarSesionActual() {
  const almacen = await cookies();
  const id = almacen.get(COOKIE)?.value;
  if (id) await db.delete(sesiones).where(eq(sesiones.id, id));
  almacen.delete(COOKIE);
}
