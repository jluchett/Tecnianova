# TECNIANOVA
## Guía de Despliegue (Cloudflare Tunnel)

> **Plan de despliegue auto-alojado mediante Cloudflare Tunnel.** La aplicación corre en un servidor propio (o VPS) y se expone a Internet de forma segura a través de `cloudflared`, sin abrir puertos públicos.

**Estado:** referencia para la puesta en producción (se ejecutará más adelante).

---

## 1. Modelo de despliegue

```text
Internet
   ↓
Cloudflare (dominio + tunnel)
   ↓
cloudflared (en el servidor)
   ├── frontend  → http://localhost:4173  (vite preview / dist)
   └── backend   → http://localhost:5050  (Express)
```

No se usan Vercel, Netlify ni hosting estático externo: el sitio se sirve desde el propio servidor.

---

## 2. Requisitos

- Node.js ≥ 20 en el servidor.
- `cloudflared` instalado.
- Dominio gestionado en Cloudflare.

---

## 3. Compilar y servir el frontend

```bash
cd frontend
npm install
npm run build        # genera dist/
npm run preview      # sirve dist/ con SPA fallback en http://localhost:4173
```

> `vite preview` ya gestiona el *fallback* de rutas del SPA (`/services`, `/about`, `/privacy`, etc. → `index.html`). Si se sirve con Nginx u otro servidor estático, hay que añadir la regla equivalente de `try_files ... /index.html`.

> **Importante:** Vite bloquea por defecto los hosts que no sean `localhost`. Al servir a través del túnel hay que permitir los dominios en `preview.allowedHosts` (ya configurado en `vite.config.js`).

### Variable de entorno del frontend

En producción, apuntar a la URL pública del backend:

```env
# frontend/.env.production (ya configurado)
VITE_API_URL=https://api.tecnianova.site
```

Si el backend se sirve bajo el mismo dominio (p. ej. `https://tecnianova.site/api`), configurar `VITE_API_URL` en consecuencia o usar un proxy.

---

## 4. Ejecutar el backend

```bash
cd backend
npm install
npm start            # node src/server.js en el puerto definido por PORT (5050)
```

Variables (`.env`):

```env
NODE_ENV=production
PORT=5050
# Orígenes permitidos por CORS (separados por coma)
FRONTEND_URL=https://tecnianova.site,https://www.tecnianova.site
```

> Nota (Fase 1): el repositorio de contactos es **en memoria** y se reinicia al reiniciar el proceso. En Fase 2 se conectará PostgreSQL.

---

## 5. Configurar Cloudflare Tunnel

1. Autenticar `cloudflared`:

   ```bash
   cloudflared tunnel login
   ```

2. Crear el túnel:

   ```bash
   cloudflared tunnel create tecnianova
   ```

3. Configurar las rutas en `~/.cloudflared/config.yml`:

   ```yaml
   tunnel: 94d9b41c-61e8-41a2-bbbf-367c11b17a0d
   credentials-file: C:\Users\prueb\.cloudflared\94d9b41c-61e8-41a2-bbbf-367c11b17a0d.json

   ingress:
     - hostname: tecnianova.site
       service: http://localhost:4173
     - hostname: www.tecnianova.site
       service: http://localhost:4173
     - hostname: api.tecnianova.site
       service: http://localhost:5050
     - service: http_status:404
   ```

4. Apuntar los DNS (en Cloudflare) de `tecnianova.site` y `api.tecnianova.site` al túnel:

   ```bash
   cloudflared tunnel route dns tecnianova tecnianova.site
   cloudflared tunnel route dns tecnianova www.tecnianova.site
   cloudflared tunnel route dns tecnianova api.tecnianova.site
   ```

5. Ejecutar el túnel (idealmente como servicio):

   ```bash
   cloudflared tunnel run tecnianova
   ```

---

## 6. Pendientes antes de publicar

- [x] Dominio definido (`https://tecnianova.site`) y aplicado.
- [x] Imagen Open Graph creada (`tools/og-image` → `public/og-image.png`).
- [x] Entidad y jurisdicción definidas (Tecnoinnova Solutions S.A.S., Colombia).
- [ ] Revisión legal profesional de las páginas (recomendada).
- [x] Configurar `VITE_API_URL` de producción (`https://api.tecnianova.site`).
- [ ] Ejecutar el backend como proceso gestionado (p. ej. systemd / PM2).
