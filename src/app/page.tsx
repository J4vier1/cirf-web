import Navbar from "@/components/Navbar";
import BookingCalendar from "@/components/BookingCalendar";
import { FadeIn, Stagger, StaggerItem } from "@/components/animations";

/* ── Datos ─────────────────────────────────────────────── */
const services = [
  {
    title: "Rehabilitación Física",
    description:
      "Tratamiento personalizado para lesiones musculares y esqueléticas mediante técnicas de vanguardia.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}
        strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7" aria-hidden="true">
        <circle cx="12" cy="5" r="2.5" />
        <path d="M4 21l3-7 5-1 5 1 3 7M9 13v-3a3 3 0 0 1 6 0v3" />
      </svg>
    ),
  },
  {
    title: "Terapia Respiratoria",
    description:
      "Cuidado especializado reflejado en diagnóstico clínico preciso para mejorar la función pulmonar.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}
        strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7" aria-hidden="true">
        <path d="M12 3v6M9 9a3 3 0 0 0-3 3v4a3 3 0 0 0 6 0M15 9a3 3 0 0 1 3 3v4a3 3 0 0 1-6 0" />
      </svg>
    ),
  },
  {
    title: "Terapia Neurológica y Deportiva",
    description:
      "Optimización del movimiento y recuperación funcional para atletas y pacientes neurológicos.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}
        strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7" aria-hidden="true">
        <path d="M5 19l5-5M19 5l-5 5M9 5H5v4M15 19h4v-4" />
      </svg>
    ),
  },
];

const stats = [
  { value: "500+", label: "Pacientes atendidos" },
  { value: "8+",   label: "Años de experiencia" },
  { value: "3",    label: "Especialidades clínicas" },
  { value: "98%",  label: "Satisfacción de pacientes" },
];

/* ── Página ────────────────────────────────────────────── */
export default function Home() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-neutral-900">
      <Navbar />

      {/* ── HERO ─────────────────────────────────────────── */}
      <section className="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 pt-20 pb-24 text-center sm:px-8">
        {/* Gradiente de fondo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(ellipse_70%_40%_at_50%_0%,#e8e8e8,transparent)]"
        />

        <FadeIn delay={0.1} direction="down">
          <span className="mb-6 inline-block rounded-full border border-neutral-200 bg-white px-4 py-1.5 text-xs font-medium uppercase tracking-widest text-neutral-500">
            Centro Integral de Rehabilitación
          </span>
        </FadeIn>

        {/* Título con marca de agua contenida dentro de él */}
        <FadeIn delay={0.2}>
          <div className="relative">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -z-10 -translate-x-1/2 -translate-y-1/2 select-none font-serif text-[10rem] font-bold leading-none text-neutral-900/[0.05] sm:text-[14rem]"
            >
              BH
            </span>
            <h1 className="relative mx-auto max-w-4xl font-serif text-5xl font-medium leading-[1.1] tracking-tight sm:text-6xl md:text-7xl lg:text-8xl">
              Recupera tu bienestar,{" "}
              <em className="not-italic text-neutral-400">sin dolor</em>
            </h1>
          </div>
        </FadeIn>

        <FadeIn delay={0.35}>
          <p className="mx-auto mt-7 max-w-xl text-balance text-base leading-relaxed text-neutral-500 sm:text-lg">
            Atención especializada y personalizada en fisioterapia integral.
            Excelencia clínica para tu bienestar físico.
          </p>
        </FadeIn>

        <FadeIn delay={0.5}>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <a
              href="#agenda"
              className="group relative overflow-hidden rounded-full bg-neutral-900 px-8 py-3.5 text-sm font-medium uppercase tracking-widest text-white transition-all hover:shadow-lg hover:shadow-neutral-900/20"
            >
              <span className="relative z-10">Agendar cita</span>
              <span className="absolute inset-0 -translate-x-full bg-neutral-700 transition-transform duration-300 group-hover:translate-x-0" />
            </a>
            <a
              href="#servicios"
              className="rounded-full border border-neutral-200 px-8 py-3.5 text-sm font-medium text-neutral-700 transition-all hover:border-neutral-400 hover:text-neutral-900"
            >
              Ver servicios
            </a>
          </div>
        </FadeIn>

        {/* Scroll indicator */}
        <FadeIn delay={0.8} direction="none">
          <div className="mt-16 flex flex-col items-center gap-2">
            <span className="text-[10px] uppercase tracking-widest text-neutral-400">Scroll</span>
            <div className="flex h-10 w-6 items-start justify-center rounded-full border-2 border-neutral-300 p-1.5">
              <div className="h-2 w-1 animate-bounce rounded-full bg-neutral-400" />
            </div>
          </div>
        </FadeIn>
      </section>

      {/* ── STATS ────────────────────────────────────────── */}
      <section className="border-y border-neutral-100 bg-neutral-50">
        <Stagger
          className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-y divide-neutral-100 px-6 sm:grid-cols-4 sm:divide-y-0 sm:px-8"
          delayStart={0.1}
        >
          {stats.map((s) => (
            <StaggerItem key={s.label}>
              <div className="flex flex-col items-center px-8 py-10 text-center">
                <span className="font-serif text-4xl font-medium tracking-tight">
                  {s.value}
                </span>
                <span className="mt-2 text-xs uppercase tracking-widest text-neutral-500">
                  {s.label}
                </span>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* ── SERVICIOS ────────────────────────────────────── */}
      <section id="servicios" className="mx-auto max-w-6xl px-6 py-28 sm:px-8">
        <FadeIn>
          <div className="mb-16 flex flex-col items-center text-center">
            <span className="mb-4 text-xs font-medium uppercase tracking-widest text-neutral-400">
              Lo que ofrecemos
            </span>
            <h2 className="font-serif text-3xl font-medium tracking-tight sm:text-4xl">
              Servicios Especializados
            </h2>
            <div className="mx-auto mt-5 h-px w-12 bg-neutral-300" />
          </div>
        </FadeIn>

        <Stagger
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          delayStart={0.1}
        >
          {services.map((service) => (
            <StaggerItem key={service.title} className="h-full">
              <article className="group flex h-full flex-col rounded-3xl border border-neutral-200 bg-white p-8 transition-all duration-300 hover:-translate-y-1 hover:border-neutral-300 hover:shadow-xl hover:shadow-neutral-100">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-50 text-neutral-700 transition-colors group-hover:bg-neutral-900 group-hover:text-white">
                  {service.icon}
                </div>
                <h3 className="mt-6 font-serif text-xl font-medium leading-snug">
                  {service.title}
                </h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-neutral-500">
                  {service.description}
                </p>
                <a
                  href="#agenda"
                  className="mt-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-neutral-900 transition-all group-hover:gap-3"
                >
                  Agendar consulta
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                </a>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* ── SEPARADOR VISUAL ─────────────────────────────── */}
      <FadeIn direction="none">
        <div className="mx-auto max-w-6xl px-6 sm:px-8">
          <div className="h-px bg-gradient-to-r from-transparent via-neutral-200 to-transparent" />
        </div>
      </FadeIn>

      {/* ── AGENDA ───────────────────────────────────────── */}
      <section id="agenda" className="bg-neutral-50">
        <div className="mx-auto max-w-6xl px-6 py-24 sm:px-8">

          {/* Encabezado centrado */}
          <FadeIn>
            <div className="mb-12 flex flex-col items-center text-center">
              <span className="mb-4 text-xs font-medium uppercase tracking-widest text-neutral-400">
                Reserva en línea
              </span>
              <h2 className="font-serif text-3xl font-medium tracking-tight sm:text-4xl">
                Agenda tu cita
              </h2>
              <div className="mx-auto mt-5 h-px w-12 bg-neutral-300" />
            </div>
          </FadeIn>

          {/* Layout 2 columnas */}
          <div className="grid grid-cols-1 gap-0 overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm lg:grid-cols-[300px_1fr]">

            {/* Panel izquierdo — información de la cita */}
            <FadeIn direction="left">
              <div className="flex flex-col justify-between gap-8 border-b border-neutral-100 bg-neutral-50 p-8 lg:border-b-0 lg:border-r">
                <div>
                  <p className="text-xs font-medium uppercase tracking-widest text-neutral-400">Consulta</p>
                  <p className="mt-2 font-serif text-2xl font-medium text-neutral-900">Evaluación inicial</p>

                  <ul className="mt-6 space-y-4">
                    <li className="flex items-start gap-3 text-sm text-neutral-600">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-[10px] text-white">⏱</span>
                      30 minutos de consulta
                    </li>
                    <li className="flex items-start gap-3 text-sm text-neutral-600">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-[10px] text-white">📍</span>
                      Ixtapan de la Sal, Estado de México
                    </li>
                    <li className="flex items-start gap-3 text-sm text-neutral-600">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-[10px] text-white">✓</span>
                      Confirmación inmediata por correo
                    </li>
                    <li className="flex items-start gap-3 text-sm text-neutral-600">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-[10px] text-white">🔔</span>
                      Recordatorio 24h antes
                    </li>
                  </ul>
                </div>

                <div className="space-y-2 border-t border-neutral-200 pt-6">
                  <p className="text-xs font-medium uppercase tracking-widest text-neutral-400">¿Preguntas?</p>
                  <a
                    href="mailto:contacto@cirf.clinic"
                    className="block text-sm text-neutral-700 underline underline-offset-4 hover:text-neutral-900 transition-colors"
                  >
                    contacto@cirf.clinic
                  </a>
                  <p className="text-xs text-neutral-400">Lun – Vie, 8am – 7pm</p>
                </div>
              </div>
            </FadeIn>

            {/* Panel derecho — calendario Cal.com */}
            <FadeIn delay={0.1}>
              <div className="h-[700px] lg:h-[620px]">
                <BookingCalendar calLink={process.env.NEXT_PUBLIC_CAL_LINK} />
              </div>
            </FadeIn>

          </div>
        </div>
      </section>

      {/* ── POR QUÉ ELEGIRNOS ─────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-6 py-28 sm:px-8">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-2 lg:items-center">
          <FadeIn direction="left">
            <div>
              <span className="text-xs font-medium uppercase tracking-widest text-neutral-400">
                Nuestra filosofía
              </span>
              <h2 className="mt-4 font-serif text-3xl font-medium leading-snug tracking-tight sm:text-4xl">
                Cada paciente merece atención{" "}
                <em className="not-italic text-neutral-400">de clase mundial</em>
              </h2>
              <p className="mt-6 text-sm leading-relaxed text-neutral-500">
                En CIRF combinamos técnicas de rehabilitación basadas en evidencia
                científica con un enfoque humano y personalizado. Tu recuperación
                es nuestra prioridad.
              </p>
              <ul className="mt-8 space-y-3">
                {[
                  "Diagnóstico clínico preciso",
                  "Planes de tratamiento individualizados",
                  "Tecnología de rehabilitación de punta",
                  "Seguimiento continuo del progreso",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-neutral-700">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-white text-[10px]">
                      ✓
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </FadeIn>

          <FadeIn direction="right" delay={0.15}>
            <div className="relative">
              {/* Placeholder visual elegante */}
              <div className="aspect-[4/3] overflow-hidden rounded-3xl bg-gradient-to-br from-neutral-100 to-neutral-50 border border-neutral-100">
                <div className="flex h-full flex-col items-center justify-center gap-4 p-8">
                  <span className="font-serif text-[6rem] font-bold leading-none text-neutral-200 select-none">
                    BH
                  </span>
                  <p className="text-center text-sm text-neutral-400 max-w-[16rem]">
                    Próximamente: galería de instalaciones y equipo clínico
                  </p>
                </div>
              </div>
              {/* Badge flotante */}
              <div className="absolute -bottom-5 -left-5 rounded-2xl border border-neutral-100 bg-white px-5 py-4 shadow-lg">
                <p className="text-xs text-neutral-500 uppercase tracking-widest">Satisfacción</p>
                <p className="font-serif text-2xl font-semibold">98%</p>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── FOOTER ───────────────────────────────────────── */}
      <footer id="contacto" className="border-t border-neutral-100 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-16 sm:px-8">
          <div className="flex flex-col gap-12 sm:flex-row sm:items-start sm:justify-between">

            {/* Marca + redes sociales */}
            <div>
              <span className="font-serif text-2xl font-bold">BH</span>
              <p className="mt-1 text-sm text-neutral-500">
                Centro Integral de Rehabilitación Física
              </p>

              {/* Iconos de redes */}
              <div className="mt-6 flex items-center gap-3">
                {/* Email */}
                <a
                  href="mailto:contacto@cirf.clinic"
                  aria-label="Enviar correo"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 text-neutral-500 transition-all hover:border-neutral-900 hover:bg-neutral-900 hover:text-white"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}
                    strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </a>

                {/* Instagram */}
                <a
                  href="https://www.instagram.com/fisioterapeuta_armandobeltran/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram de Armando Beltrán"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 text-neutral-500 transition-all hover:border-[#E1306C] hover:bg-[#E1306C] hover:text-white"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}
                    strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </a>

                {/* Facebook (placeholder, enlace pendiente) */}
                <a
                  href="#"
                  aria-label="Facebook (próximamente)"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 text-neutral-500 transition-all hover:border-[#1877F2] hover:bg-[#1877F2] hover:text-white"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}
                    strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                  </svg>
                </a>
              </div>
            </div>

            {/* Links */}
            <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3 sm:gap-16">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-neutral-900">
                  Clínica
                </p>
                <ul className="space-y-2 text-neutral-500">
                  <li><a href="#servicios" className="hover:text-neutral-900 transition-colors">Servicios</a></li>
                  <li><a href="#agenda"    className="hover:text-neutral-900 transition-colors">Agendar cita</a></li>
                </ul>
              </div>
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-neutral-900">
                  Contacto
                </p>
                <ul className="space-y-2 text-neutral-500">
                  <li>
                    <a href="mailto:contacto@cirf.clinic" className="hover:text-neutral-900 transition-colors">
                      contacto@cirf.clinic
                    </a>
                  </li>
                  <li>+52 55 0000 0000</li>
                </ul>
              </div>
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-neutral-900">
                  Horarios
                </p>
                <ul className="space-y-2 text-neutral-500">
                  <li>Lun — Vie: 8am – 7pm</li>
                  <li>Sáb: 9am – 2pm</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-neutral-100 pt-8 text-xs text-neutral-400 sm:flex-row">
            <p>© {new Date().getFullYear()} CIRF. Todos los derechos reservados.</p>
            <p>Hecho con cuidado en México 🇲🇽</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
