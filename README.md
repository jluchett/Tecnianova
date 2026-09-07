# TECNIANOVA

> **Tecnología con propósito. Innovación con resultados.**

Tecnianova es una marca de consultoría y soluciones tecnológicas orientada a ayudar a profesionales, emprendedores y empresas a aprovechar la tecnología de manera práctica: consultoría tecnológica, Inteligencia Artificial aplicada, automatización de procesos y desarrollo de soluciones digitales.

Este repositorio contiene la plataforma digital de Tecnianova, construida de forma progresiva según el [Roadmap](./docs/ROADMAP.md).

## 📁 Estructura

```
tecnianova/
├── docs/          # Documentación estratégica (branding, design system, servicios, arquitectura, roadmap)
├── frontend/      # React + Vite + React Router (Website MVP)
├── backend/       # Node.js + Express (REST API)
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

## 🚀 Estado del proyecto

- ✅ **FASE 0 — Fundación**: documentación estratégica completa.
- 🚧 **FASE 1 — Website MVP**: frontend (Home, Servicios, Sobre, Contacto) + backend mínimo.

## 🧰 Stack

- **Frontend:** React, Vite, React Router, CSS moderno (design tokens).
- **Backend:** Node.js, Express, REST API.
- **Base de datos:** PostgreSQL (futuro).

## 🏁 Desarrollo local

### Requisitos

- Node.js ≥ 20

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

Copiar `.env.example` a `.env` en el backend y completar los valores. Los secretos nunca se exponen mediante variables `VITE_*`.

## 🚀 Despliegue

El despliegue planificado es auto-alojado mediante **Cloudflare Tunnel**. Consulta [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) para los pasos.
