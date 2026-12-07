"use client";

import { useState } from "react";

export function BotonUbicacion() {
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [mensaje, setMensaje] = useState("");
  const [buscando, setBuscando] = useState(false);

  function obtenerUbicacion() {
    if (!("geolocation" in navigator)) {
      setMensaje("Tu navegador no permite obtener la ubicación.");
      return;
    }
    setBuscando(true);
    setMensaje("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setBuscando(false);
      },
      (err) => {
        setMensaje(
          err.code === err.PERMISSION_DENIED
            ? "Bloqueaste el permiso de ubicación."
            : "No se pudo obtener la ubicación. Intenta de nuevo.",
        );
        setBuscando(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <input type="hidden" name="latitud" value={coords?.lat ?? ""} />
      <input type="hidden" name="longitud" value={coords?.lng ?? ""} />
      <button
        type="button"
        onClick={obtenerUbicacion}
        disabled={buscando}
        className="self-start rounded border px-4 py-2 disabled:opacity-50"
      >
        {buscando
          ? "Obteniendo ubicación..."
          : coords
            ? "Actualizar ubicación"
            : "Agregar mi ubicación"}
      </button>
      {coords && (
        <p className="text-sm text-zinc-500">
          Ubicación: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
        </p>
      )}
      {mensaje && <p className="text-sm text-red-500">{mensaje}</p>}
    </div>
  );
}