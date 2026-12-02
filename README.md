# TECNIANOVA

> **Tecnología con propósito. Innovación con resultados.**

Tecnianova es una marca de consultoría y soluciones tecnológicas orientada a ayudar a profesionales, emprendedores y empresas a aprovechar la tecnología de manera práctica: consultoría tecnológica, Inteligencia Artificial aplicada, automatización de procesos y desarrollo de soluciones digitales.

Este repositorio contiene la plataforma digital de Tecnianova, construida de forma progresiva según el [Roadmap](./docs/ROADMAP.md) y desplegada en producción en [https://tecnianova.site](https://tecnianova.site).

## 📁 Estructura

```text
tecnianova/
├── docs/          # Documentación estratégica y técnica (branding, design system, servicios, arquitectura, roadmap, deployment)
├── frontend/      # React 18 + Vite 5 + React Router 6 (Sitio público, Agenda /booking y Panel /admin)
├── backend/       # Node.js + Express + PostgreSQL + Nodemailer (REST API /api/v1)
├── tools/         # Utilidades (generación de imagen Open Graph)
├── deploy.ps1     # Script de despliegue automatizado al servidor Moto E7
├── deploy.bat     # Lanzador directo de deploy.ps1 para Windows
└── README.md
```

## 📚 Documentación

| Documento | Descripción |
|-----------|-------------|
| [DOCUMENTO_MAESTRO_TECNIANOVA.md](./docs/DOCUMENTO_MAESTRO_TECNIANOVA.md) | Visión estratégica completa |
| [BRANDING.md](./docs/BRANDING.md) | Identidad y guía de marca |
| [DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md) | Design tokens y sistema visual |
| [SERVICIOS.md](./docs/SERVICIOS.md) | Portafolio comercial |
| [ARQUITECTURA.md](./docs/ARQUITECTURA.md) | Arquitectura técnica del ecosistema |
| [ROADMAP.md](./docs/ROADMAP.md) | Plan de ejecución por fases |
| [DEPLOYMENT.md](./docs/DEPLOYMENT.md) | Arquitectura de producción 24/7 (Moto E7, PostgreSQL, Nginx, Cloudflare Tunnel y backups) |

## 🚀 Estado del proyecto

- ✅ **FASE 0 — Fundación**: documentación estratégica y técnica completa.
- ✅ **FASE 1 — Website MVP + Producción 24/7**: Home, Servicios, Nosotros, Contacto, Legal/Privacidad, SEO/OG, API REST, SMTP y despliegue en servidor propio.
- ✅ **FASE 2 — Conversión**:
  - Formulario inteligente de contacto (`/contact`) con rol, presupuesto estimado y preselección desde `/services`.
  - Agenda y reservas en línea (`/booking`) con disponibilidad L–V 9:00–18:00 (UTC-5), prevención de doble reserva en PostgreSQL y correos con enlace a Google Calendar.
  - Analytics propio sin cookies en PostgreSQL (visitas, fuentes de tráfico, CTAs y conversiones).
  - Panel administrativo privado (`/admin`, `noindex`, protegido con `ADMIN_API_KEY`) para gestionar Leads, Reservas y métricas.
  - Seguridad base: `ADMIN_API_KEY` en endpoints administrativos y rate limiting compatible con Cloudflare.
- 🚧 **FASE 3 — Comercialización**: reservas pagas en línea, órdenes, webhooks y pasarela de pagos.

## 🧰 Stack en producción

- **Frontend:** React 18, Vite 5, React Router 6, CSS con Design Tokens (servido estáticamente por **Nginx**).
- **Backend:** Node.js (ESM), Express 4, `pg`, Nodemailer, gestionado por **PM2**.
- **Base de datos:** **PostgreSQL 18** (`tecnianova_db`: tablas `contacts`, `bookings`, `analytics_events`) con backups diarios automáticos.
- **Infraestructura 24/7:** Motorola Moto E7 con Termux (`Termux:Boot`, Nginx `:8080`, PM2 `:5050`, `cronie`) expuesto con HTTPS mediante **Cloudflare Tunnel**.

## 🏁 Desarrollo local

### Requisitos

- Node.js ≥ 20
- PostgreSQL (opcional en desarrollo: si `DATABASE_URL` está vacío, el backend usa repositorios en memoria automáticamente)

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

```bash
cd backend
npm install
npm run dev
```

## ⚙️ Variables de entorno

Copiar `backend/.env.example` a `backend/.env` y completar los valores (`DATABASE_URL`, `ADMIN_API_KEY`, `FRONTEND_URL`, `SMTP_*`). Los secretos nunca se versionan ni se exponen mediante variables `VITE_*`.

## 🚀 Despliegue a producción

Desde la raíz del repositorio en Windows:

```powershell
# Desplegar frontend + backend y verificar producción
.\deploy.bat

# Solo frontend o solo backend
.\deploy.bat -Target frontend
.\deploy.bat -Target backend

# Instalar nuevas dependencias de backend en el servidor
.\deploy.bat -Target backend -InstallDeps
```

Consulta [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) para la guía operativa completa, backups y recuperación ante reinicios.
