# TECNIANOVA
## Design System

> **Sistema de diseño para construir experiencias digitales consistentes, profesionales y escalables.**

**Documento:** DESIGN_SYSTEM.md  
**Versión:** 1.0  
**Estado:** Base inicial del sistema de diseño  
**Fecha:** Septiembre de 2026

---

# 📋 Índice

1. [Propósito](#1-propósito)
2. [Principios del Sistema](#2-principios-del-sistema)
3. [Fundamentos](#3-fundamentos)
4. [Design Tokens](#4-design-tokens)
5. [Sistema de Colores](#5-sistema-de-colores)
6. [Tipografía](#6-tipografía)
7. [Espaciado](#7-sistema-de-espaciado)
8. [Layout y Contenedores](#8-layout-y-contenedores)
9. [Breakpoints](#9-breakpoints)
10. [Border Radius](#10-border-radius)
11. [Sombras](#11-sombras)
12. [Botones](#12-botones)
13. [Inputs y Formularios](#13-inputs-y-formularios)
14. [Cards](#14-cards)
15. [Badges](#15-badges)
16. [Navbar](#16-navbar)
17. [Secciones](#17-secciones)
18. [Estados](#18-estados)
19. [Iconografía](#19-iconografía)
20. [Animaciones](#20-animaciones)
21. [Responsive Design](#21-responsive-design)
22. [Accesibilidad](#22-accesibilidad)
23. [CSS Variables](#23-css-variables-base)
24. [Estructura de Componentes](#24-estructura-de-componentes)
25. [Checklist](#25-checklist-de-implementación)

---

# 1. Propósito

El Design System de Tecnianova transforma las decisiones estratégicas de `BRANDING.md` en reglas concretas para diseño y desarrollo.

Su objetivo es garantizar que todos los productos digitales de Tecnianova compartan una identidad coherente.

```text
BRANDING
    ↓
DESIGN SYSTEM
    ↓
COMPONENTES
    ↓
INTERFACES
    ↓
PRODUCTOS
```

Este sistema debe permitir construir:

- 🌐 Sitio web corporativo
- 📱 Aplicaciones web
- 📊 Dashboards
- 🤖 AI Assessment
- 👤 Portal de clientes
- ⚙️ Panel administrativo

---

# 2. Principios del Sistema

## 1. Claridad antes que decoración

Cada elemento visual debe tener un propósito.

## 2. Consistencia antes que variedad

Un componente debe comportarse igual en toda la plataforma.

## 3. Simplicidad antes que complejidad

La interfaz debe ser fácil de comprender.

## 4. Accesibilidad por defecto

El diseño debe considerar diferentes usuarios y dispositivos.

## 5. Escalabilidad

Las decisiones actuales deben funcionar en productos futuros.

---

# 3. Fundamentos

La identidad visual de Tecnianova se construye sobre cinco pilares.

```text
┌─────────────────────────────────┐
│          TECNIANOVA             │
├─────────────────────────────────┤
│                                 │
│  01  COLOR                      │
│  02  TIPOGRAFÍA                 │
│  03  ESPACIADO                  │
│  04  COMPONENTES                │
│  05  MOVIMIENTO                 │
│                                 │
└─────────────────────────────────┘
```

---

# 4. Design Tokens

Los Design Tokens son valores reutilizables que representan decisiones de diseño.

## Categorías

```text
tokens/
│
├── colors
├── typography
├── spacing
├── radius
├── shadows
├── breakpoints
├── transitions
└── z-index
```

Principio:

> **Nunca repetir valores arbitrarios cuando exista un token del sistema.**

---

# 5. Sistema de Colores

## 🎨 Brand Colors

### Primary

| Token | HEX | Uso |
|---|---|---|
| `--color-primary-950` | `#071426` | Fondos oscuros |
| `--color-primary-900` | `#0B1F3A` | Color principal |
| `--color-primary-800` | `#102A4C` | Hover oscuro |
| `--color-primary-700` | `#16345D` | Elementos secundarios |

### Secondary

| Token | HEX | Uso |
|---|---|---|
| `--color-secondary-700` | `#1E40AF` | Estados |
| `--color-secondary-600` | `#1D4ED8` | Azul innovación |
| `--color-secondary-500` | `#2563EB` | Botones y enlaces |
| `--color-secondary-400` | `#60A5FA` | Elementos suaves |

### Accent

| Token | HEX | Uso |
|---|---|---|
| `--color-accent-600` | `#0891B2` | Accent fuerte |
| `--color-accent-500` | `#06B6D4` | Destacados |
| `--color-accent-400` | `#22D3EE` | Detalles |

---

## Neutral Colors

| Token | HEX |
|---|---|
| `--color-white` | `#FFFFFF` |
| `--color-slate-50` | `#F8FAFC` |
| `--color-slate-100` | `#F1F5F9` |
| `--color-slate-200` | `#E2E8F0` |
| `--color-slate-300` | `#CBD5E1` |
| `--color-slate-400` | `#94A3B8` |
| `--color-slate-500` | `#64748B` |
| `--color-slate-600` | `#475569` |
| `--color-slate-700` | `#334155` |
| `--color-slate-800` | `#1E293B` |
| `--color-slate-900` | `#0F172A` |

---

## Semantic Colors

### Success

```text
#16A34A
```

### Warning

```text
#F59E0B
```

### Error

```text
#DC2626
```

### Info

```text
#2563EB
```

---

## Uso recomendado

```text
PRIMARY
████████████  #0B1F3A

SECONDARY
████████████  #1D4ED8

ACCENT
████████████  #06B6D4

NEUTRAL
████████████  #F8FAFC
```

### Regla

```text
70% Neutrales
20% Azul principal
10% Acentos
```

El color accent debe utilizarse con moderación.

---

# 6. Tipografía

## Fuente principal

# Inter

Tecnianova utilizará inicialmente una única familia tipográfica.

```css
font-family:
  "Inter",
  system-ui,
  -apple-system,
  BlinkMacSystemFont,
  "Segoe UI",
  sans-serif;
```

---

## Escala tipográfica

### Display

| Token | Tamaño | Line Height | Weight |
|---|---:|---:|---:|
| `display-xl` | 64px | 1.1 | 700 |
| `display-lg` | 56px | 1.1 | 700 |
| `display-md` | 48px | 1.15 | 700 |

### Headings

| Token | Tamaño | Line Height | Weight |
|---|---:|---:|---:|
| `h1` | 42px | 1.15 | 700 |
| `h2` | 32px | 1.2 | 700 |
| `h3` | 24px | 1.3 | 600 |
| `h4` | 20px | 1.4 | 600 |

### Body

| Token | Tamaño | Line Height | Weight |
|---|---:|---:|---:|
| `body-lg` | 18px | 1.6 | 400 |
| `body-md` | 16px | 1.6 | 400 |
| `body-sm` | 14px | 1.5 | 400 |
| `caption` | 12px | 1.4 | 500 |

---

## Mobile Typography

En dispositivos pequeños:

```text
H1
42px → 36px

H2
32px → 28px

Display
64px → 42px
```

La tipografía debe adaptarse fluidamente.

Ejemplo:

```css
font-size: clamp(2.25rem, 5vw, 4rem);
```

---

# 7. Sistema de Espaciado

Tecnianova utiliza una escala basada en múltiplos de 4.

| Token | Valor |
|---|---:|
| `space-1` | 4px |
| `space-2` | 8px |
| `space-3` | 12px |
| `space-4` | 16px |
| `space-5` | 20px |
| `space-6` | 24px |
| `space-8` | 32px |
| `space-10` | 40px |
| `space-12` | 48px |
| `space-16` | 64px |
| `space-20` | 80px |
| `space-24` | 96px |
| `space-32` | 128px |

---

## Uso conceptual

```text
ELEMENTOS INTERNOS
8px – 24px

COMPONENTES
16px – 32px

SECCIONES
64px – 128px
```

---

# 8. Layout y Contenedores

## Container principal

```css
max-width: 1200px;
margin-inline: auto;
padding-inline: 24px;
```

## Tamaños

| Token | Ancho |
|---|---:|
| `container-sm` | 640px |
| `container-md` | 768px |
| `container-lg` | 1024px |
| `container-xl` | 1200px |
| `container-2xl` | 1400px |

---

## Regla de contenido

El contenido de lectura no debe extenderse demasiado.

Para textos largos:

```text
max-width: 720px
```

Para hero:

```text
max-width: 800px
```

---

# 9. Breakpoints

Sistema Mobile First.

| Nombre | Tamaño |
|---|---:|
| `xs` | 0px |
| `sm` | 640px |
| `md` | 768px |
| `lg` | 1024px |
| `xl` | 1280px |
| `2xl` | 1536px |

## Estrategia

```text
MOBILE
   ↓
TABLET
   ↓
LAPTOP
   ↓
DESKTOP
```

Nunca diseñar Desktop y luego intentar "encoger" la interfaz.

---

# 10. Border Radius

| Token | Valor |
|---|---:|
| `radius-sm` | 6px |
| `radius-md` | 10px |
| `radius-lg` | 16px |
| `radius-xl` | 24px |
| `radius-full` | 9999px |

## Uso

```text
Inputs     → md
Buttons    → md
Cards      → lg
Hero       → xl
Avatars    → full
```

---

# 11. Sombras

Las sombras deben ser sutiles.

## Shadow SM

```css
0 1px 2px rgba(15, 23, 42, 0.05)
```

## Shadow MD

```css
0 4px 12px rgba(15, 23, 42, 0.08)
```

## Shadow LG

```css
0 12px 32px rgba(15, 23, 42, 0.12)
```

### Principio

> Las sombras indican elevación, no decoración.

---

# 12. Botones

## Primary Button

Uso:

- CTA principal
- Acciones importantes
- Conversión

```text
Background: Primary
Text: White
Radius: 10px
Height: 48px
Padding: 16px 24px
```

### Estados

```text
DEFAULT
    ↓
HOVER
    ↓
ACTIVE
    ↓
LOADING
    ↓
DISABLED
```

---

## Secondary Button

```text
Background: Transparent
Border: Primary
Text: Primary
```

Uso:

- Acciones secundarias
- CTAs alternativos

---

## Ghost Button

```text
Background: Transparent
Border: None
Text: Primary
```

Uso:

- Acciones terciarias
- Navegación contextual

---

## Tamaños

| Tamaño | Altura |
|---|---:|
| Small | 36px |
| Medium | 44px |
| Large | 48px |
| XL | 56px |

---

# 13. Inputs y Formularios

## Input estándar

```text
Height: 48px
Radius: 10px
Border: Neutral 300
Background: White
Padding: 12px 16px
```

## Estados

### Default

```text
Border: #CBD5E1
```

### Focus

```text
Border: Secondary
Ring: Secondary suave
```

### Error

```text
Border: Error
Message: Error
```

### Disabled

```text
Background: Neutral 100
Text: Neutral 400
```

---

# 14. Cards

## Card estándar

```text
Background: White
Border: Neutral 200
Radius: 16px
Padding: 24px
```

## Card Hover

```text
Transform: translateY(-4px)
Shadow: MD
Transition: 200ms
```

### Importante

No todas las cards necesitan hover.

Solo los elementos interactivos.

---

# 15. Badges

Uso:

- Categorías
- Estados
- Tecnologías
- Etiquetas

## Ejemplo

```text
┌──────────────────┐
│  IA APLICADA     │
└──────────────────┘
```

Características:

```text
Font size: 12px
Weight: 600
Padding: 6px 10px
Radius: Full
```

---

# 16. Navbar

## Desktop

```text
LOGO

Inicio
Servicios
Metodología
Tecnianova

                    [ Contacto ]
```

## Mobile

```text
LOGO                       ☰
```

---

## Características

```text
Height: 72px
Background: White
Position: Sticky
Top: 0
Z-index: 100
```

En scroll:

```text
Background: rgba(...)
Backdrop blur
Border inferior suave
```

---

# 17. Secciones

## Section Standard

```css
padding-block: 96px;
```

## Mobile

```css
padding-block: 64px;
```

## Estructura

```text
EYEBROW

TÍTULO PRINCIPAL

DESCRIPCIÓN

────────────────────

CONTENIDO
```

---

## Eyebrow

Ejemplo:

```text
INTELIGENCIA ARTIFICIAL
```

Características:

```text
Uppercase
Letter spacing
Font 12px
Weight 600
Secondary color
```

---

# 18. Estados

Todo componente interactivo debe considerar estados.

```text
DEFAULT
HOVER
FOCUS
ACTIVE
DISABLED
LOADING
ERROR
SUCCESS
```

## Regla

> No diseñar únicamente el estado bonito o ideal.

Diseñar también:

- Errores
- Cargas
- Vacíos
- Éxitos
- Deshabilitados

---

# 19. Iconografía

## Recomendación

Utilizar una sola librería de iconos.

Opciones:

- Lucide
- Heroicons

## Estilo

```text
Lineal
Minimalista
Consistente
Stroke uniforme
```

## Tamaños

| Tamaño | Uso |
|---|---|
| 16px | Inline |
| 20px | Botones |
| 24px | UI |
| 32px | Features |
| 48px | Destacados |

---

# 20. Animaciones

## Filosofía

> El movimiento debe comunicar, no distraer.

## Duraciones

| Token | Tiempo |
|---|---:|
| Fast | 150ms |
| Normal | 200ms |
| Slow | 300ms |
| Emphasis | 500ms |

## Usos

### Hover

```text
150ms – 200ms
```

### Modals

```text
200ms – 300ms
```

### Entrada de secciones

```text
300ms – 500ms
```

---

## Animaciones permitidas

- Fade
- Slide sutil
- Scale sutil
- Elevación

## Evitar

- Rebotes excesivos
- Rotaciones innecesarias
- Animaciones infinitas decorativas
- Efectos distractores

---

# 21. Responsive Design

## Principio Mobile First

El diseño comienza en:

```text
320px
```

Y escala progresivamente.

## Grid

### Mobile

```text
1 columna
```

### Tablet

```text
2 columnas
```

### Desktop

```text
3 o 4 columnas
```

Ejemplo:

```css
grid-template-columns:
repeat(auto-fit, minmax(280px, 1fr));
```

---

# 22. Accesibilidad

## Contraste

El texto debe mantener contraste suficiente.

Evitar:

```text
Gris claro sobre blanco
Azul claro sobre blanco
Texto pequeño con poco contraste
```

## Focus

Nunca eliminar:

```css
outline
```

sin proporcionar una alternativa visible.

## Formularios

Cada input debe tener:

- Label
- Descripción cuando sea necesaria
- Mensaje de error

## Botones

No depender únicamente del color para comunicar estados.

---

# 23. CSS Variables Base

Ejemplo inicial para el proyecto:

```css
:root {
  /* Brand */
  --color-primary-950: #071426;
  --color-primary-900: #0B1F3A;
  --color-primary-800: #102A4C;
  --color-primary-700: #16345D;

  --color-secondary-700: #1E40AF;
  --color-secondary-600: #1D4ED8;
  --color-secondary-500: #2563EB;
  --color-secondary-400: #60A5FA;

  --color-accent-600: #0891B2;
  --color-accent-500: #06B6D4;
  --color-accent-400: #22D3EE;

  /* Neutrals */
  --color-white: #FFFFFF;
  --color-slate-50: #F8FAFC;
  --color-slate-100: #F1F5F9;
  --color-slate-200: #E2E8F0;
  --color-slate-300: #CBD5E1;
  --color-slate-400: #94A3B8;
  --color-slate-500: #64748B;
  --color-slate-600: #475569;
  --color-slate-700: #334155;
  --color-slate-800: #1E293B;
  --color-slate-900: #0F172A;

  /* Semantic */
  --color-success: #16A34A;
  --color-warning: #F59E0B;
  --color-error: #DC2626;
  --color-info: #2563EB;

  /* Typography */
  --font-family-base: "Inter", system-ui, sans-serif;

  /* Radius */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  --radius-full: 9999px;

  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.05);
  --shadow-md: 0 4px 12px rgba(15, 23, 42, 0.08);
  --shadow-lg: 0 12px 32px rgba(15, 23, 42, 0.12);

  /* Transitions */
  --transition-fast: 150ms ease;
  --transition-normal: 200ms ease;
  --transition-slow: 300ms ease;
}
```

---

# 24. Estructura de Componentes

Propuesta para el frontend:

```text
src/
│
├── components/
│   │
│   ├── ui/
│   │   ├── Button/
│   │   ├── Input/
│   │   ├── Card/
│   │   ├── Badge/
│   │   └── Container/
│   │
│   ├── layout/
│   │   ├── Navbar/
│   │   ├── Footer/
│   │   └── Section/
│   │
│   └── sections/
│       ├── Hero/
│       ├── Services/
│       ├── Methodology/
│       └── CTA/
│
├── styles/
│   ├── tokens.css
│   ├── globals.css
│   └── animations.css
│
└── pages/
```

---

# 25. Arquitectura Visual

```mermaid
flowchart TD
    A[BRANDING] --> B[DESIGN TOKENS]
    B --> C[UI COMPONENTS]
    C --> D[SECTION COMPONENTS]
    D --> E[PAGES]
    E --> F[TECNIANOVA PLATFORM]
```

---

# 26. Reglas para Desarrollo

## Nunca

```text
❌ Colores hardcodeados repetidamente
❌ Márgenes arbitrarios
❌ Fuentes diferentes sin criterio
❌ Border radius aleatorios
❌ Animaciones inconsistentes
```

## Siempre

```text
✅ Usar tokens
✅ Reutilizar componentes
✅ Mantener escala de espaciado
✅ Diseñar estados
✅ Validar responsive
✅ Considerar accesibilidad
```

---

# 27. Checklist de Implementación

## Foundations

- [x] Colores definidos
- [x] Tipografía definida
- [x] Espaciado definido
- [x] Breakpoints definidos
- [x] Radius definidos
- [x] Sombras definidas

## Componentes Base

- [ ] Button
- [ ] Input
- [ ] Textarea
- [ ] Select
- [ ] Card
- [ ] Badge
- [ ] Modal
- [ ] Alert
- [ ] Loader

## Layout

- [ ] Container
- [ ] Navbar
- [ ] Footer
- [ ] Section

## Estados

- [ ] Hover
- [ ] Focus
- [ ] Active
- [ ] Disabled
- [ ] Loading
- [ ] Error
- [ ] Empty states

## Calidad

- [ ] Mobile responsive
- [ ] Accesibilidad
- [ ] Contraste
- [ ] Navegación por teclado
- [ ] Performance

---

# 28. Evolución del Design System

El sistema debe evolucionar junto con Tecnianova.

## Versión 1.0

```text
Website
+
Landing
+
Servicios
```

## Versión 2.0

```text
Portal de clientes
+
Reservas
+
Pagos
```

## Versión 3.0

```text
AI Assessment
+
Dashboard
+
Reportes
```

## Versión futura

```text
TECNIANOVA DESIGN SYSTEM

Web
App
Dashboard
Client Portal
Admin Platform
Reports
```

---

# Declaración Final

El Design System de Tecnianova no existe para imponer restricciones innecesarias.

Existe para lograr algo más importante:

> **Que cada nueva pantalla, producto o servicio parezca parte de la misma empresa.**

La consistencia visual transmite:

```text
CONSISTENCIA
      ↓
PROFESIONALISMO
      ↓
CONFIANZA
      ↓
MARCA FUERTE
```

---

# 🚀 Próximo Documento

## SERVICIOS.md

El siguiente documento debe definir detalladamente el portafolio comercial de Tecnianova:

1. Servicios iniciales.
2. Problemas que resuelven.
3. Público objetivo.
4. Entregables.
5. Modalidades.
6. Flujo comercial.
7. Precios orientativos.
8. Servicios futuros.
9. Paquetes.
10. Estrategia de escalabilidad.

---

> **Tecnología con propósito. Innovación con resultados.**
>
> # TECNIANOVA
