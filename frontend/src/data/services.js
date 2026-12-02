export const services = [
  {
    id: 'consultoria',
    icon: 'lightbulb',
    title: 'Consultoría Tecnológica',
    short: 'Orientación experta para decidir con confianza antes de invertir tiempo o dinero.',
    description:
      'Sesión profesional para analizar un problema, proyecto o decisión tecnológica. Ideal para quienes necesitan una segunda opinión técnica, validar una idea o definir una arquitectura.',
    audience: 'Profesionales, emprendedores, startups y equipos de desarrollo.',
    includes: [
      'Preparación previa según la información proporcionada',
      'Sesión de consultoría en línea',
      'Análisis del problema',
      'Recomendaciones técnicas',
      'Próximos pasos sugeridos',
    ],
    deliverable: 'Resumen de Consultoría: hallazgos, recomendaciones y próximos pasos.',
    badge: 'Reserva y pago en línea',
    plans: [
      {
        slug: 'consultoria',
        label: 'Sesión individual (60 min)',
        priceCop: 180000,
        note: '1 sesión 1:1 + resumen de recomendaciones',
      },
      {
        slug: 'consultoria-pack-3',
        label: 'Pack 3 sesiones (3 × 60 min)',
        priceCop: 480000,
        originalPriceCop: 540000,
        note: 'Ahorras $60.000 · Plan evolutivo + seguimiento',
      },
    ],
  },
  {
    id: 'diagnostico',
    icon: 'search',
    title: 'Diagnóstico de Oportunidades Tecnológicas e IA',
    short: 'Identificamos dónde la tecnología y la IA pueden generar mejoras reales en tu negocio.',
    description:
      'Analizamos procesos, herramientas y necesidades para detectar oportunidades de mejora mediante tecnología, automatización e Inteligencia Artificial, y las priorizamos por impacto y viabilidad.',
    audience: 'Empresas que saben que deben modernizarse pero no saben por dónde empezar.',
    includes: [
      'Entrevista de descubrimiento',
      'Análisis de procesos y herramientas',
      'Identificación de oportunidades',
      'Priorización por impacto y complejidad',
      'Roadmap de implementación',
    ],
    deliverable: 'Informe de Oportunidades Tecnológicas con recomendaciones y roadmap.',
    badge: 'Servicio diferenciador',
  },
  {
    id: 'ia',
    icon: 'sparkles',
    title: 'Inteligencia Artificial Aplicada',
    short: 'Diseñamos e implementamos soluciones de IA donde existe un caso de uso real.',
    description:
      'No implementamos IA por moda. Identificamos casos concretos —asistentes internos, procesamiento documental, clasificación o análisis— y construimos soluciones medibles.',
    audience: 'Empresas con procesos intensivos en información y datos.',
    includes: [
      'Evaluación del caso de uso',
      'Proof of Concept o prototipo',
      'Integración técnica',
      'Documentación y capacitación',
      'Métricas de resultado',
    ],
    deliverable: 'Estrategia, PoC o integración de IA según el alcance del proyecto.',
    badge: 'Implementación',
  },
  {
    id: 'automatizacion',
    icon: 'zap',
    title: 'Automatización de Procesos',
    short: 'Reducimos tareas manuales y repetitivas con flujos inteligentes.',
    description:
      'Identificamos tareas repetitivas y diseñamos flujos que reducen el trabajo manual, integran sistemas y liberan tiempo para lo que realmente importa.',
    audience: 'Equipos de operaciones, administración, ventas y atención al cliente.',
    includes: [
      'Identificación del proceso',
      'Medición de frecuencia y pasos',
      'Diseño del flujo automatizado',
      'Implementación',
      'Medición de resultados',
    ],
    deliverable: 'Flujos automatizados e integraciones con documentación.',
    badge: 'Implementación',
  },
  {
    id: 'desarrollo',
    icon: 'code',
    title: 'Desarrollo de Soluciones',
    short: 'Construimos software a medida cuando una herramienta existente no resuelve la necesidad.',
    description:
      'Aplicaciones web, herramientas internas, dashboards, APIs y sistemas con IA, construidos con una arquitectura clara y orientados a resultados.',
    audience: 'Empresas con necesidades específicas no cubiertas por herramientas estándar.',
    includes: [
      'Análisis inicial y arquitectura',
      'Diseño funcional',
      'Desarrollo iterativo',
      'Pruebas',
      'Documentación y despliegue',
    ],
    deliverable: 'Solución digital funcional, documentada y desplegada según alcance.',
    badge: 'Implementación',
  },
  {
    id: 'mentoria',
    icon: 'users',
    title: 'Mentoría Tecnológica',
    short: 'Acompañamiento individual para mejorar conocimientos o tomar decisiones técnicas.',
    description:
      'Sesiones individuales o programas de mentoría sobre desarrollo web, arquitectura, React, Node.js, APIs, bases de datos o IA aplicada.',
    audience: 'Personas y equipos que quieren avanzar con un guía técnico.',
    includes: [
      'Diagnóstico del punto de partida',
      'Objetivos y plan personalizado',
      'Sesiones de acompañamiento',
      'Revisión y feedback',
      'Recursos recomendados',
    ],
    deliverable: 'Plan de mentoría y seguimiento según la modalidad elegida.',
    badge: 'Reserva y pago en línea',
    plans: [
      {
        slug: 'mentoria',
        label: 'Sesión individual (60 min)',
        priceCop: 120000,
        note: '1 sesión 1:1 práctica + feedback',
      },
      {
        slug: 'mentoria-programa-4',
        label: 'Programa 4 sesiones (4 × 60 min)',
        priceCop: 420000,
        originalPriceCop: 480000,
        note: 'Ahorras $60.000 · Plan personalizado y metas',
      },
    ],
  },
];

export const technologyPartner = {
  id: 'partner',
  icon: 'layers',
  title: 'Technology Partner',
  short: 'Acompañamiento tecnológico recurrente para empresas sin equipo técnico completo.',
  description:
    'Tecnianova actúa como aliado tecnológico externo: consultoría mensual, evaluación tecnológica, roadmap y recomendaciones continuas.',
  includes: [
    'Reuniones periódicas',
    'Consultoría estratégica',
    'Revisión de proyectos',
    'Roadmap tecnológico',
    'Identificación de oportunidades',
  ],
  badge: 'Ingreso recurrente',
};
