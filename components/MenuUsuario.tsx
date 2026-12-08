import Link from "next/link";
import { obtenerUsuarioActual } from "@/lib/auth";
import { cerrarSesionAction } from "@/app/auth/actions";

export async function MenuUsuario() {
  const usuario = await obtenerUsuarioActual();

  if (!usuario) {
    return (
      <div className="ml-auto flex gap-4">
        <Link href="/login">Iniciar sesión</Link>
        <Link href="/registro">Registrarse</Link>
      </div>
    );
  }

  return (
    <div className="ml-auto flex items-center gap-3">
      <span className="text-sm text-zinc-500">{usuario.nombre}</span>
      <form action={cerrarSesionAction}>
        <button type="submit" className="text-sm underline">
          Salir
        </button>
      </form>
    </div>
  );
}
