# TECNIANOVA
## Guía de Despliegue y Operación 24/7 (Motorola Moto E7 + Cloudflare Tunnel)

> **Estado:** En producción 24/7 en `https://tecnianova.site` y `https://api.tecnianova.site`.

La plataforma corre de forma autónoma y auto-alojada en un servidor casero **Motorola Moto E7 con Termux**, expuesto a Internet con HTTPS automático mediante **Cloudflare Tunnel** (sin abrir puertos públicos en el router).

---

## 1. Arquitectura de producción

```text
Internet (HTTPS)
   ↓
Cloudflare DNS + Tunnel (tecnianova-tunnel · 94d9b41c-61e8-41a2-bbbf-367c11b17a0d)
   ↓
cloudflared (nativo en Moto E7 · ~/.cloudflared/config.yml)
   ├── tecnianova.site / www.tecnianova.site → http://127.0.0.1:8080 (Nginx · SPA dist/)
   └── api.tecnianova.site                   → http://127.0.0.1:5050 (PM2 · tecnianova-api)
                                                   ↓
                                              PostgreSQL 18 (127.0.0.1:5432 · tecnianova_db)
```

### Servicios en el Moto E7 (`192.168.3.151`, SSH puerto `8022`)

| Servicio | Ubicación / Puerto | Gestión |
|---|---|---|
| **Nginx** (Frontend estático SPA) | `:8080` · `~/server/sites/default/` | `$PREFIX/etc/nginx/nginx.conf` (`try_files $uri $uri/ /index.html;` + `gzip`) |
| **Node.js API** (`tecnianova-api`) | `:5050` · `~/server/apps/tecnianova-api/` | PM2 (`--max-memory-restart 200M`) |
| **PostgreSQL 18** | `:5432` (solo localhost) · BD `tecnianova_db`, usuario `tecnianova` | `pg_ctl` + backups diarios con `cronie` |
| **Cloudflare Tunnel** | `~/.cloudflared/config.yml` | `cloudflared tunnel --config ~/.cloudflared/config.yml run` |
| **Panel local del servidor** | `http://192.168.3.151:9000` (solo LAN, autenticado) | PM2 (`moto-panel`) |
| **Arranque automático** | `~/.termux/boot/start-server.sh` | App `Termux:Boot` al encender/reiniciar el teléfono |

---

## 2. Despliegue rápido desde Windows (`deploy.bat` / `deploy.ps1`)

Los archivos [deploy.ps1](../deploy.ps1) y [deploy.bat](../deploy.bat) en la raíz del repositorio automatizan compilación, subida por `scp`, reinicio de PM2 y verificación HTTPS sin tocar el `.env` de producción.

```powershell
# Desplegar frontend + backend y verificar salud pública
.\deploy.bat

# Solo frontend (cambios en React / CSS)
.\deploy.bat -Target frontend

# Solo backend (cambios en Node.js / Express)
.\deploy.bat -Target backend

# Backend instalando dependencias nuevas de package.json
.\deploy.bat -Target backend -InstallDeps

# Simular sin modificar el servidor
.\deploy.bat -DryRun
```

> Puedes sobreescribir el destino mediante variables de entorno (`MOTO_HOST`, `MOTO_USER`, `MOTO_PORT`, `MOTO_SSH_KEY`) o parámetros de `deploy.ps1`.

---

## 3. Variables de entorno

### Frontend ([frontend/.env.production](../frontend/.env.production))

```env
VITE_API_URL=https://api.tecnianova.site
```

Nunca colocar secretos en variables `VITE_*`.

### Backend (`~/server/apps/tecnianova-api/.env` en el Moto E7, permisos `chmod 600`)

```env
NODE_ENV=production
PORT=5050
FRONTEND_URL=https://tecnianova.site,https://www.tecnianova.site
DATABASE_URL=postgres://tecnianova:<PASSWORD>@127.0.0.1:5432/tecnianova_db
ADMIN_API_KEY=<CLAVE_HEX_64_CHARS>

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=<CORREO_GMAIL>
SMTP_PASS=<APP_PASSWORD_GMAIL>
EMAIL_TO=contacto@tecnianova.site
EMAIL_FROM=TECNIANOVA <contacto@tecnianova.site>
SITE_URL=https://tecnianova.site
WHATSAPP_LINK=https://wa.me/573194638932

# Pasarela de pagos Wompi (Sandbox: pub_test_/test_* · Producción: pub_prod_/prod_*)
PAYMENT_PROVIDER=wompi
PAYMENT_PUBLIC_KEY=<PUB_KEY_WOMPI>
PAYMENT_PRIVATE_KEY=<PRV_KEY_WOMPI>
PAYMENT_INTEGRITY_SECRET=<INTEGRITY_SECRET_WOMPI>
PAYMENT_EVENTS_SECRET=<EVENTS_SECRET_WOMPI>
PAYMENT_ORDER_TTL_MINUTES=30
```

> **URL del Webhook a configurar en el panel de Wompi:**  
> `https://api.tecnianova.site/api/v1/payments/webhooks/wompi`

### Rutas públicas vs protegidas

- **Públicas**:
  - `GET /api/v1/health` (estado del API y conexión a PostgreSQL)
  - `POST /api/v1/contacts` (rate limit: 5/15 min por IP vía `CF-Connecting-IP`)
  - `GET /api/v1/bookings/services`, `GET /api/v1/bookings/slots?date=YYYY-MM-DD`, `POST /api/v1/bookings` (rate limit: 5/15 min)
  - `GET /api/v1/payments/config`, `GET /api/v1/payments/orders/:reference`, `POST /api/v1/payments/orders/:reference/retry`
  - `POST /api/v1/payments/webhooks/wompi` (validado con firma criptográfica SHA-256 de Wompi)
  - `POST /api/v1/analytics/event` (registro sin cookies de visitas y CTAs)
- **Protegidas con `x-api-key` / `Authorization: Bearer` (`ADMIN_API_KEY`)**:
  - `GET /api/v1/contacts`, `PATCH /api/v1/contacts/:id/status`
  - `GET /api/v1/bookings`, `PATCH /api/v1/bookings/:id/status`
  - `GET /api/v1/payments/orders`, `PATCH /api/v1/payments/orders/:id/status`
  - `GET /api/v1/analytics/summary?days=30`
- **Panel web `/admin`**: marcado `noindex, nofollow` y bloqueado en `robots.txt`; solicita `ADMIN_API_KEY` al abrir sesión (`sessionStorage`).

Para consultar `ADMIN_API_KEY` desde CMD en Windows:

```cmd
ssh -i "%USERPROFILE%\.gemini\antigravity\scratch\moto-e7-server\moto_key" -p 8022 u0_a164@192.168.3.151 "grep '^ADMIN_API_KEY=' ~/server/apps/tecnianova-api/.env"
```

---

## 4. Base de datos PostgreSQL y Backups automáticos

Las tablas (`contacts`, `bookings` con índice único anti doble-reserva, `orders`, `payments` y `analytics_events`) se crean y actualizan automáticamente al iniciar `tecnianova-api` ([pool.js](../backend/src/shared/database/pool.js)).

### Backups diarios (retención de 7 días)

- **Script en el Moto E7**: `~/server/scripts/backup-db.sh`
- **Programación (`crontab`)**: todos los días a las **03:00 AM** (`0 3 * * *`) mediante `crond` (`cronie`).
- **Destino**: `~/server/backups/tecnianova_db_YYYY-MM-DD_HHMM.sql.gz` (`chmod 600`, validado con `gzip -t`).
- **Log**: `~/server/logs/backup.log`.

### Comandos útiles (por SSH en el Moto E7)

```bash
# Ejecutar un backup manual ahora mismo
~/server/scripts/backup-db.sh

# Ver backups guardados y últimos logs
ls -lh ~/server/backups/
tail -n 10 ~/server/logs/backup.log

# Restaurar un backup (ejemplo sobre una BD limpia)
gunzip -c ~/server/backups/tecnianova_db_YYYY-MM-DD_HHMM.sql.gz | psql -d tecnianova_db
```

---

## 5. Arranque automático y verificación tras reinicio

El script `~/.termux/boot/start-server.sh` (ejecutado automáticamente por `Termux:Boot`) levanta todos los servicios en orden seguro:

1. `termux-wake-lock` (evita suspensión de CPU).
2. `sshd` (acceso remoto SSH en `:8022`).
3. `crond` (backups diarios de PostgreSQL).
4. `pg_ctl` + espera activa con `pg_isready` (hasta 15 s) para garantizar que PostgreSQL esté listo.
5. `nginx` (frontend SPA en `:8080`).
6. `pm2 resurrect` (`moto-panel` + `tecnianova-api`).
7. `cloudflared tunnel --config ~/.cloudflared/config.yml run` (túnel público de `tecnianova.site`).

### Checklist tras un reinicio del Moto E7
1. Esperar ~60–90 segundos tras encender Android y conectarse al Wi-Fi.
2. Verificar `https://tecnianova.site/`, `https://tecnianova.site/booking` y `https://api.tecnianova.site/api/v1/health` (`"database":"connected"`).
3. Confirmar por SSH que corren `sshd`, `crond`, `postgres`, `nginx`, `pm2` (`moto-panel`, `tecnianova-api`) y `cloudflared`.
