# Etapa 7: Revisión de los datos desde Cliente_A

Topología: Cliente_A (192.168.10.10) → Router (192.168.10.1 / enp0s9 10.0.4.15, NAT)
→ laptop anfitriona (10.0.4.2) → contenedor Docker notas-db (puerto 5433).

## Router
```bash
cat /proc/sys/net/ipv4/ip_forward        # debe ser 1
sudo iptables -t nat -A POSTROUTING -o enp0s9 -j MASQUERADE
nc -zv 10.0.4.2 5433
```

## Cliente_A
```bash
sudo resolvectl dns enp0s3 8.8.8.8 1.1.1.1
sudo apt update && sudo apt install -y postgresql-client
psql -h 10.0.4.2 -p 5433 -U postgres -d notas
SELECT id, titulo, latitud, longitud FROM notas ORDER BY id;
```