# CIRF — Centro Integral de Rehabilitación Física

Sitio web **PWA** de alta performance para clínica de fisioterapia especializada. Construido con Next.js 14 App Router, Tailwind CSS y Framer Motion. Incluye agenda en línea integrada con Cal.com y un sistema de recordatorios automáticos por WhatsApp.

---

## Índice

1. [Stack tecnológico](#stack-tecnológico)
2. [Arquitectura del sistema](#arquitectura-del-sistema)
3. [Estructura del proyecto](#estructura-del-proyecto)
4. [Requisitos previos](#requisitos-previos)
5. [Instalación local](#instalación-local)
6. [Variables de entorno](#variables-de-entorno)
7. [Scripts disponibles](#scripts-disponibles)
8. [Servicios técnicos integrados](#servicios-técnicos-integrados)
   - [Cal.com — Agenda en línea](#calcom--agenda-en-línea)
   - [WhatsApp Web — Recordatorios automáticos](#whatsapp-web--recordatorios-automáticos)
   - [SQLite — Base de datos local](#sqlite--base-de-datos-local)
   - [PWA — Progressive Web App](#pwa--progressive-web-app)
9. [Seguridad](#seguridad)
10. [Despliegue](#despliegue)
11. [Pruebas locales con URL pública](#pruebas-locales-con-url-pública)
12. [Roadmap](#roadmap)

---

## Stack tecnológico

| Capa | Tecnología | Versión |
|---|---|---|
| Framework | [Next.js](https://nextjs.org) (App Router, TypeScript) | 14.2.35 |
| UI / Estilos | [Tailwind CSS](https://tailwindcss.com) + tokens de diseño propios | 3.4.6 |
| Animaciones | [Framer Motion](https://www.framer.com/motion/) | ^12 |
| Agenda en línea | [Cal.com Embed](https://cal.com/docs/core-features/embed) (`@calcom/embed-react`) | 1.5.1 |
| PWA | [`@ducanh2912/next-pwa`](https://github.com/DuCanhGH/next-pwa) + Web App Manifest | 10.2.7 |
| Base de datos | SQLite vía [`@libsql/client`](https://github.com/tursodatabase/libsql-client-ts) | ^0.14 |
| Recordatorios | [`whatsapp-web.js`](https://wwebjs.dev) + [`node-cron`](https://github.com/kelektiv/node-cron) | ^1.26 / ^3 |
| Fuentes | Google Fonts — Playfair Display (serif) + Inter (sans) | next/font |
| Runtime | Node.js | ≥ 18 |
| Hosting recomendado | [Vercel](https://vercel.com) | — |

---

## Arquitectura del sistema

```
┌──────────────────────────────────────────────────────┐
│               Navegador / PWA instalable             │
│   Hero → Servicios → Agenda → Filosofía → Contacto   │
└─────────────────┬────────────────────────────────────┘
                  │ HTTPS
┌─────────────────▼────────────────────────────────────┐
│                 Next.js (Vercel / servidor)           │
│                                                      │
│  GET  /                → Landing page (SSG)          │
│  POST /api/webhooks/cal → Webhook Cal.com (HMAC)     │
└─────────┬──────────────────────────┬─────────────────┘
          │ @libsql/client           │ iframe embed
┌─────────▼─────────────┐  ┌────────▼────────────────┐
│  data/reminders.db    │  │  app.cal.com (Cal.com)  │
│  (SQLite local)       │  │  Vista de calendario    │
└─────────┬─────────────┘  └─────────────────────────┘
          │ node-cron (cada 15 min)
┌─────────▼─────────────┐
│  WhatsApp Web Worker  │  ← proceso Node.js separado
│  scripts/reminder-    │     whatsapp-web.js
│  worker.js            │     LocalAuth (sesión local)
└───────────────────────┘
```

**Flujo de una reserva:**
```
Paciente agenda en Cal.com
    → Cal.com dispara webhook → POST /api/webhooks/cal
    → Se valida firma HMAC SHA-256
    → Se guarda recordatorio en SQLite (24h antes de la cita)
    → node-cron detecta recordatorio pendiente
    → WhatsApp Worker envía mensaje al paciente
    → Se marca como enviado en la BD
```

---

## Estructura del proyecto

```
/
├── public/
│   ├── icons/
│   │   ├── icon-192x192.png     # Ícono PWA
│   │   └── icon-512x512.png     # Ícono PWA (splash)
│   └── manifest.json            # Web App Manifest (PWA)
│
├── scripts/
│   └── reminder-worker.js       # Worker WhatsApp (proceso independiente)
│
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── webhooks/cal/
│   │   │       └── route.ts     # Endpoint POST — webhook de Cal.com
│   │   ├── globals.css          # Variables CSS + directivas Tailwind
│   │   ├── layout.tsx           # Root layout, metadata, fuentes
│   │   └── page.tsx             # Landing page principal
│   │
│   ├── components/
│   │   ├── animations.tsx       # FadeIn, Stagger, StaggerItem (Framer Motion)
│   │   ├── BookingCalendar.tsx  # Embed de Cal.com
│   │   └── Navbar.tsx           # Navbar fija con animación de scroll
│   │
│   └── lib/
│       └── reminders-db.ts      # Singleton conexión SQLite
│
├── data/
│   └── .gitkeep                 # Carpeta para reminders.db y sesión WA
│
├── .env.example                 # Plantilla de variables de entorno
├── .gitignore
├── next.config.js               # Config Next.js + headers HTTP de seguridad
├── package.json
├── postcss.config.js
├── tailwind.config.js           # Tokens de diseño (colores, tipografía)
└── tsconfig.json
```

---

## Requisitos previos

- **Node.js ≥ 18** (probado en v26.0.0)
- **npm ≥ 9**
- Cuenta en [Cal.com](https://cal.com) con al menos un tipo de evento creado
- (Opcional) [ngrok](https://ngrok.com) para pruebas con webhook local

---

## Instalación local

```bash
# 1. Clonar el repositorio
git clone https://github.com/J4vier1/cirf-web.git
cd cirf-web

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env.local
# → Editar .env.local con los valores reales

# 4. Iniciar servidor de desarrollo
npm run dev
# → http://localhost:3000
```

---

## Variables de entorno

| Variable | Descripción | Ejemplo |
|---|---|---|
| `NEXT_PUBLIC_CAL_LINK_INITIAL` | Slug del evento de primera cita (recomendado 60 min) | `usuario/evaluacion-inicial-60min` |
| `NEXT_PUBLIC_CAL_LINK_FOLLOWUP` | Slug del evento de seguimiento (ej. 30 min) | `usuario/seguimiento-30min` |
| `NEXT_PUBLIC_CAL_LINK` | Fallback si no defines los dos enlaces anteriores | `usuario/30min` |
| `CAL_WEBHOOK_SECRET` | Secret HMAC para validar webhooks | `sha256hex...` |
| `WHATSAPP_PAIRING_PHONE` | (Opcional) Número para vinculación por código sin QR | `+52XXXXXXXXXX` |

> **Regla de oro:** nunca subas `.env.local` a Git. Ya está excluido en `.gitignore`.

---

## Scripts disponibles

```bash
npm run dev           # Servidor de desarrollo con hot-reload
npm run build         # Build de producción optimizado
npm run start         # Servidor de producción local (requiere build previo)
npm run lint          # Análisis estático con ESLint
npm run type-check    # Verificación TypeScript sin emitir archivos

# Worker de recordatorios (proceso separado al servidor web)
npm run worker        # Iniciar worker de WhatsApp
npm run worker:watch  # Iniciar worker con reinicio automático (desarrollo)
```

---

## Servicios técnicos integrados

### Cal.com — Agenda en línea

[Cal.com](https://cal.com) es la plataforma de agendamiento de citas. Se integra de dos formas:

**1. Embed visual (`AgendaSection.tsx` + `BookingCalendar.tsx`)**

La agenda muestra dos modalidades de reserva: **Primera cita** y **Seguimiento**.
En escritorio se fuerza vista **semanal** (`week_view`) y en móvil se usa **columna** (`column_view`) para mantener legibilidad y selección rápida de horarios.

```typescript
// src/components/BookingCalendar.tsx
import Cal, { getCalApi } from "@calcom/embed-react";

// Configuración aplicada al embed
getCalApi()["ui"]({
  theme: "light",
  cssVarsPerTheme: { light: { "cal-brand": "#000000" } },
  hideEventTypeDetails: true,
  layout: "week_view", // en móvil se adapta a column_view
});
```

Los enlaces de evento se inyectan con variables de entorno independientes:

```typescript
<AgendaSection
  initialCalLink={process.env.NEXT_PUBLIC_CAL_LINK_INITIAL}
  followUpCalLink={process.env.NEXT_PUBLIC_CAL_LINK_FOLLOWUP}
/>
```

**2. Webhook (`/api/webhooks/cal`)**

Cal.com notifica al servidor cada vez que ocurre un evento (reserva creada, cancelada o reprogramada). El endpoint valida la firma HMAC antes de procesar:

```
POST https://TU_DOMINIO/api/webhooks/cal
Header: x-cal-signature-256: sha256=<hmac>
```

Eventos que se procesan:

| Evento Cal.com | Acción en el sistema |
|---|---|
| `BOOKING_CREATED` | Guarda recordatorio 24h antes de la cita |
| `BOOKING_RESCHEDULED` | Actualiza fecha/hora del recordatorio |
| `BOOKING_CANCELLED` | Elimina el recordatorio de la BD |

---

### WhatsApp Web — Recordatorios automáticos

El worker (`scripts/reminder-worker.js`) es un proceso Node.js **independiente** que se ejecuta en paralelo al servidor web.

**Tecnologías usadas:**
- `whatsapp-web.js` — automatiza WhatsApp Web mediante Puppeteer
- `node-cron` — ejecuta la revisión cada 15 minutos
- `qrcode-terminal` — muestra el QR en terminal para autenticación inicial

**Primera ejecución (autenticación):**

```bash
npm run worker
# → Aparece un QR en la terminal
# → Escanea con WhatsApp (dispositivo vinculado)
# → La sesión se guarda en data/wwebjs_auth/ para reutilizarse
```

**Lógica del worker:**

```
cada 15 minutos:
  SELECT * FROM reminders
  WHERE sent = 0
    AND reminder_time BETWEEN ahora AND ahora + 15min

  para cada recordatorio:
    → enviar mensaje WhatsApp al paciente
    → marcar como enviado (sent = 1)
```

**Formato del mensaje enviado:**
```
¡Hola [Nombre]! 👋
Te recordamos que tienes una cita en *CIRF* mañana a las [hora].
Si necesitas cancelar o reprogramar, contáctanos con anticipación.
¡Hasta pronto!
```

---

### SQLite — Base de datos local

Se usa `@libsql/client` (compatible con Node.js 26+) para almacenar los recordatorios pendientes.

**Esquema de la tabla `reminders`:**

```sql
CREATE TABLE IF NOT EXISTS reminders (
  booking_id       TEXT PRIMARY KEY,
  patient_name     TEXT NOT NULL,
  phone            TEXT NOT NULL,
  appointment_time INTEGER NOT NULL,   -- timestamp Unix ms
  reminder_time    INTEGER NOT NULL,   -- 24h antes de appointment_time
  sent             INTEGER DEFAULT 0,  -- 0 = pendiente, 1 = enviado
  created_at       INTEGER NOT NULL    -- timestamp de creación
);
```

El archivo de base de datos (`data/reminders.db`) está excluido de Git y se crea automáticamente al iniciar el worker por primera vez.

> **Para producción:** se recomienda migrar a [Turso](https://turso.tech) (SQLite distribuido, plan gratuito disponible) usando el mismo `@libsql/client` con una URL remota.

---

### PWA — Progressive Web App

El sitio puede instalarse como aplicación nativa en móvil y escritorio.

**Configuración (`public/manifest.json`):**

```json
{
  "name": "CIRF - Centro Integral de Rehabilitación Física",
  "short_name": "CIRF",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#ffffff",
  "orientation": "any",
  "icons": [
    { "src": "/icons/icon-192x192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512x512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

El Service Worker se genera automáticamente con `@ducanh2912/next-pwa` durante el build de producción. En desarrollo está desactivado para no interferir con el hot-reload.

---

## Seguridad

Todos los headers se aplican globalmente en `next.config.js`:

| Header | Valor | Protege contra |
|---|---|---|
| `Content-Security-Policy` | Whitelist estricta | XSS, inyección de scripts |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` | Downgrade a HTTP |
| `X-Content-Type-Options` | `nosniff` | MIME sniffing |
| `X-Frame-Options` | `SAMEORIGIN` | Clickjacking |
| `X-XSS-Protection` | `1; mode=block` | XSS en navegadores legacy |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Filtración de URLs internas |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | Acceso no autorizado a hardware |
| `poweredByHeader` | `false` | Fingerprinting del servidor |

**Validación de webhooks:**

```typescript
// Verifica la firma HMAC con comparación en tiempo constante
// para prevenir ataques de timing
timingSafeEqual(
  Buffer.from(`sha256=${expectedHash}`),
  Buffer.from(receivedSignature)
)
```

---

## Despliegue

### Vercel (recomendado para el sitio web)

```bash
# Opción A — CLI
npm i -g vercel
vercel login
vercel --prod

# Opción B — GitHub (CI/CD automático)
# 1. Conecta el repo en vercel.com/new
# 2. Agrega las variables de entorno en el dashboard
# 3. Cada push a main despliega automáticamente
```

### Worker de WhatsApp (servidor dedicado)

El worker requiere un proceso persistente con sistema de archivos. Opciones:

| Plataforma | Plan gratuito | Notas |
|---|---|---|
| [Railway](https://railway.app) | $5 créditos/mes | Recomendado, fácil de configurar |
| VPS (DigitalOcean, Hetzner) | No | Mayor control, desde ~$4/mes |
| Mac local | ✅ | Válido para producción inicial |

---

## Pruebas locales con URL pública

Para probar los webhooks de Cal.com desde local, usa [ngrok](https://ngrok.com):

```bash
# 1. Instalar ngrok
brew install ngrok/ngrok/ngrok

# 2. Autenticar (una sola vez)
ngrok config add-authtoken TU_TOKEN

# 3. Exponer el servidor local
ngrok http 3000
# → Obtienes: https://abc123.ngrok-free.app
```

Usa la URL de ngrok en Cal.com → Settings → Webhooks mientras desarrollas.

---

## Roadmap

- [ ] Dominio personalizado (`cirf.clinic`)
- [ ] Íconos PWA con branding real de CIRF
- [ ] Enlace de Facebook en footer
- [ ] Galería de instalaciones y equipo clínico
- [ ] Worker WhatsApp en servidor dedicado (Railway)
- [ ] Migración de SQLite local a Turso para producción
- [ ] Panel de administración básico

---

## Licencia

Proyecto privado — © 2026 CIRF. Todos los derechos reservados.
