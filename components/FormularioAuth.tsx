"use client";

import { useActionState } from "react";
import Link from "next/link";
import { iniciarSesionAction, registrarAction, type EstadoAuth } from "@/app/auth/actions";

export function FormularioAuth({ modo }: { modo: "login" | "registro" }) {
  const accionServidor = modo === "login" ? iniciarSesionAction : registrarAction;
  const [estado, accion, pendiente] = useActionState<EstadoAuth, FormData>(accionServidor, {
    error: null,
  });

  return (
    <form action={accion} className="mt-4 flex max-w-sm flex-col gap-4">
      {estado.error && (
        <p role="alert" className="rounded border border-red-500 p-3 text-red-500">
          {estado.error}
        </p>
      )}
      {modo === "registro" && (
        <input
          name="nombre"
          required
          maxLength={100}
          placeholder="Nombre"
          defaultValue={estado.nombre}
          className="rounded border p-2"
        />
      )}
      <input
        name="email"
        type="email"
        required
        placeholder="Correo"
        autoComplete="email"
        defaultValue={estado.email}
        className="rounded border p-2"
      />
      <input
        name="password"
        type="password"
        required
        minLength={modo === "registro" ? 8 : undefined}
        placeholder="Contraseña"
        autoComplete={modo === "registro" ? "new-password" : "current-password"}
        className="rounded border p-2"
      />
      <button
        type="submit"
        disabled={pendiente}
        className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {pendiente ? "Espere..." : modo === "login" ? "Iniciar sesión" : "Crear cuenta"}
      </button>
      {modo === "login" ? (
        <p className="text-sm">
          ¿No tienes cuenta? <Link href="/registro" className="underline">Regístrate</Link>
        </p>
      ) : (
        <p className="text-sm">
          ¿Ya tienes cuenta? <Link href="/login" className="underline">Inicia sesión</Link>
        </p>
      )}
    </form>
  );
}
