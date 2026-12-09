#!/usr/bin/env python3
"""Muestra las notas de la app en una tabla, desde Cliente_A.

Uso:
  python3 tabla.py                          -> base local (Docker en la laptop, vía el Router)
  python3 tabla.py correo@ejemplo.com       -> base local, solo las notas de ese usuario
  python3 tabla.py --nube                   -> base en la nube (Neon, la que usa Vercel)
  python3 tabla.py --nube correo@ejemplo.com

En modo --nube pide la cadena de conexión de Neon (no se muestra al escribirla)
o la toma de la variable de entorno NOTAS_URL.

Usa el cliente psql (paquete postgresql-client); no necesita instalar nada más.
La contraseña se pide al ejecutar: no se guarda en este archivo.
"""
import getpass
import os
import shutil
import subprocess
import sys

HOST = os.environ.get("NOTAS_HOST", "10.0.4.2")   # laptop vista desde la red de VMs
PUERTO = os.environ.get("NOTAS_PUERTO", "5433")
USUARIO_BD = "postgres"
BD = "notas"
SEP = "\x1f"

MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]

SQL = r"""
SELECT n.id,
       coalesce(u.nombre, '(sin dueño)'),
       replace(n.titulo, E'\n', ' '),
       replace(replace(n.contenido, E'\r', ''), E'\n', ' '),
       to_char(n.creada_en AT TIME ZONE 'America/Mexico_City', 'YYYY-MM-DD'),
       CASE WHEN n.latitud IS NULL THEN ''
            ELSE round(n.latitud::numeric, 4) || ', ' || round(n.longitud::numeric, 4) END
FROM public.notas n
LEFT JOIN public.usuarios u ON u.id = n.usuario_id
WHERE n.archivada = false
  AND (:'email' = '' OR u.email = lower(:'email'))
ORDER BY u.nombre, n.id;
"""


def fecha_corta(iso):
    anio, mes, dia = iso.split("-")
    return f"{int(dia)} {MESES[int(mes) - 1]} {anio}"


def recortar(texto, ancho):
    return texto if len(texto) <= ancho else texto[: ancho - 1] + "…"


def consultar(email, password=None, url=None):
    opciones = ["-X", "-q", "-A", "-t", "-F", SEP, "-v", f"email={email}", "-v", "ON_ERROR_STOP=1"]
    if url:
        comando = ["psql", url] + opciones
        entorno = dict(os.environ)
    else:
        comando = ["psql", "-h", HOST, "-p", PUERTO, "-U", USUARIO_BD, "-d", BD] + opciones
        entorno = dict(os.environ, PGPASSWORD=password)
    resultado = subprocess.run(comando, input=SQL, capture_output=True, text=True, env=entorno)
    if resultado.returncode != 0:
        print("Error al consultar la base de datos:\n" + resultado.stderr.strip())
        sys.exit(1)
    filas = []
    for linea in resultado.stdout.splitlines():
        if linea.strip():
            c = linea.split(SEP)
            filas.append([c[0], c[1], c[2], c[3], fecha_corta(c[4]), c[5]])
    return filas


def dibujar(filas):
    titulos = ["#", "Usuario", "Título", "Contenido", "Fecha", "Ubicación"]
    ancho_term = shutil.get_terminal_size((120, 20)).columns
    # anchos máximos razonables por columna; Contenido toma lo que sobre
    maximos = [4, 16, 26, None, 11, 20]
    anchos = []
    for i, t in enumerate(titulos):
        natural = max([len(t)] + [len(f[i]) for f in filas])
        anchos.append(natural if maximos[i] is None else min(natural, maximos[i]))
    fijo = sum(a for i, a in enumerate(anchos) if i != 3) + 3 * len(titulos) + 1
    anchos[3] = max(10, min(anchos[3], ancho_term - fijo))

    linea = "+" + "+".join("-" * (a + 2) for a in anchos) + "+"

    def fila_txt(valores):
        return "| " + " | ".join(recortar(v, a).ljust(a) for v, a in zip(valores, anchos)) + " |"

    print(linea)
    print(fila_txt(titulos))
    print(linea)
    for f in filas:
        print(fila_txt(f))
    print(linea)


def main():
    args = [a.strip() for a in sys.argv[1:]]
    nube = "--nube" in args
    args = [a for a in args if a != "--nube"]
    email = args[0] if args else ""

    if nube:
        url = os.environ.get("NOTAS_URL") or getpass.getpass("Cadena de conexión de Neon: ")
        filas = consultar(email, url=url.strip())
        origen = "base de datos en la nube (Neon / Vercel)"
    else:
        password = os.environ.get("PGPASSWORD") or getpass.getpass(
            f"Contraseña de PostgreSQL ({USUARIO_BD}@{HOST}:{PUERTO}): ")
        filas = consultar(email, password=password)
        origen = f"base de datos local '{BD}' en {HOST}:{PUERTO}"

    encabezado = f"Notas de {email}" if email else "Notas de todos los usuarios"
    print(f"\n{encabezado}  —  {origen}\n")
    if not filas:
        print("No hay notas para mostrar.")
        return
    dibujar(filas)
    print(f"{len(filas)} nota(s)\n")


if __name__ == "__main__":
    main()
