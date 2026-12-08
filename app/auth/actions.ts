"use server";

import { z } from "zod";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { usuarios } from "@/db/schema";
import { cifrarPassword, verificarPassword, crearSesion, cerrarSesionActual } from "@/lib/auth";

export type EstadoAuth = { error: string | null; nombre?: string; email?: string };

const esquemaRegistro = z.object({
  nombre: z.string().trim().min(1, "El nombre es obligatorio").max(100),
  email: z.string().email("El correo no es válido").max(255),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
});

export async function registrarAction(
  _estado: EstadoAuth,
  formData: FormData,
): Promise<EstadoAuth> {
  const nombre = String(formData.get("nombre") ?? "");
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  const resultado = esquemaRegistro.safeParse({ nombre, email, password });
  if (!resultado.success) {
    return { error: resultado.error.issues[0].message, nombre, email };
  }

  const [existente] = await db.select({ id: usuarios.id }).from(usuarios).where(eq(usuarios.email, email));
  if (existente) {
    return { error: "Ya existe una cuenta con ese correo", nombre, email };
  }

  const [nuevo] = await db
    .insert(usuarios)
    .values({
      nombre: resultado.data.nombre,
      email,
      passwordHash: await cifrarPassword(password),
    })
    .returning({ id: usuarios.id });

  await crearSesion(nuevo.id);
  redirect("/notas");
}

export async function iniciarSesionAction(
  _estado: EstadoAuth,
  formData: FormData,
): Promise<EstadoAuth> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  const [usuario] = await db.select().from(usuarios).where(eq(usuarios.email, email));
  if (!usuario || !(await verificarPassword(password, usuario.passwordHash))) {
    return { error: "Correo o contraseña incorrectos", email };
  }

  await crearSesion(usuario.id);
  redirect("/notas");
}

export async function cerrarSesionAction() {
  await cerrarSesionActual();
  redirect("/login");
}
