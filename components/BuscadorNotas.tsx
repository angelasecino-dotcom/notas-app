"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function BuscadorNotas() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [texto, setTexto] = useState(searchParams.get("q") ?? "");

  useEffect(() => {
    // Debounce: espera 300 ms sin teclear antes de cambiar la URL
    const temporizador = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      const q = texto.trim();
      if (q) params.set("q", q);
      else params.delete("q");

      const nueva = params.toString() ? `${pathname}?${params}` : pathname;
      const actual = searchParams.toString()
        ? `${pathname}?${searchParams}`
        : pathname;

      // replace (no push): no llena el historial con cada letra
      if (nueva !== actual) router.replace(nueva, { scroll: false });
    }, 300);

    return () => clearTimeout(temporizador);
  }, [texto, pathname, router, searchParams]);

  return (
    <input
      type="search"
      value={texto}
      onChange={(e) => setTexto(e.target.value)}
      placeholder="Buscar notas..."
      aria-label="Buscar notas"
      className="w-full rounded border p-2 sm:max-w-xs"
    />
  );
}