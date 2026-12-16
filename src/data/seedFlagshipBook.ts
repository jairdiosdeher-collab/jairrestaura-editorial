import {
  Book,
  ConceptResource,
  EditorialSettings,
  ResearchSource,
} from '../types/editorial';

export const DEFAULT_SETTINGS: EditorialSettings = {
  id: 'default',
  editorialName: 'JAIRRESTAURA EDITORIAL',
  directorName: 'Pastor Psicólogo Jair Hernández',
  motto: 'Leer, comprender y transformar la experiencia humana',
  city: 'Edición Digital Académica',
  defaultLegalNotice:
    '© JAIRRESTAURA EDITORIAL. Obra dirigida por el Pastor Psicólogo Jair Hernández. Todos los derechos reservados. Las reflexiones clínicas, filosóficas y pastorales contenidas en esta publicación tienen fines educativos, comprensivos y de acompañamiento humano; no sustituyen la evaluación ni la intervención médica o psicológica individualizada.',
  defaultAuthorBio:
    'Jair Hernández es psicólogo y pastor orientado al estudio de la psicopatología comprensiva, el neurodesarrollo en la adultez, el trauma relacional, la filosofía existencial y la restauración integral de la persona y la familia. Dirige JAIRRESTAURA EDITORIAL con el propósito de tender puentes rigurosos y humanos entre la ciencia psicológica, el pensamiento filosófico y la vida espiritual.',
};

const PARTS = [
  {
    id: 'part-1',
    romanNumeral: 'PARTE I',
    title: 'COMPRENDER EL ESPECTRO',
    summary:
      'Fundamentos conceptuales del trastorno del espectro autista, paradigma de la neurodiversidad, criterios diagnósticos vigentes y heterogeneidad clínica.',
  },
  {
    id: 'part-2',
    romanNumeral: 'PARTE II',
    title: 'EL ADULTO AUTISTA',
    summary:
      'Trayectorias de diagnóstico tardío, expresiones diferenciadas, camuflaje social, identidad, comunicación, perfil sensorial, funciones ejecutivas y agotamiento.',
  },
  {
    id: 'part-3',
    romanNumeral: 'PARTE III',
    title: 'COMPRENSIÓN CLÍNICA',
    summary:
      'Proceso de evaluación psicológica en adultos, diagnóstico diferencial, comorbilidades frecuentes, instrumentos estandarizados, sistemas DSM-5-TR y CIE-11, y apoyos basados en evidencia.',
  },
  {
    id: 'part-4',
    romanNumeral: 'PARTE IV',
    title: 'EXISTENCIA Y SENTIDO',
    summary:
      'Construcción de identidad y aceptación, vivencia fenomenológica de la diferencia, vínculos familiares, autonomía, proyecto vital y dignidad humana.',
  },
  {
    id: 'part-5',
    romanNumeral: 'PARTE V',
    title: 'REFLEXIÓN Y APLICACIÓN',
    summary:
      'Casos ilustrativos ficticios, preguntas de profundización personal y clínica, orientaciones para familias y profesionales, glosario técnico y bibliografía científica.',
  },
];

interface ChapterBlueprint {
  partId: string;
  number: number;
  title: string;
  status: 'pendiente' | 'borrador' | 'revisado' | 'completo';
  content: string;
  subchapters?: Array<{ id: string; title: string; content: string }>;
  reflectionQuestions?: string[];
}

const CHAPTER_BLUEPRINTS: ChapterBlueprint[] = [
  {
    partId: 'part-1',
    number: 1,
    title: 'Qué es el trastorno del espectro autista',
    status: 'revisado',
    content: `Hablar del trastorno del espectro autista (TEA) en la vida adulta exige superar dos reduccionismos frecuentes: por un lado, la imagen estereotipada centrada exclusivamente en la infancia o en presentaciones con discapacidad intelectual severa; por otro, la banalización superficial de una condición compleja del neurodesarrollo.

Desde el consenso clínico contemporáneo, el autismo se comprende como una condición del neurodesarrollo de origen multifactorial, con una sólida base genética interactuando con factores tempranos del desarrollo neural. No se trata de una enfermedad adquirida que deba "curarse", ni de una falla moral o relacional de crianza, sino de una configuración neurobiológica particular que organiza la manera en que la persona percibe los estímulos, procesa la información social, regula su mundo sensorial e integra patrones de interés y conducta.

El término "espectro" no describe una línea recta que va de "leve" a "grave", sino una constelación multidimensional de fortalezas, necesidades de apoyo, estilos cognitivos y desafíos adaptativos que pueden variar significativamente en un mismo adulto según el contexto ambiental, el nivel de exigencia social y la presencia o ausencia de apoyos comprensivos.`,
    subchapters: [
      {
        id: 'sub-1-1',
        title: '1.1 Evolución histórica del concepto clínico',
        content:
          'Durante décadas, los criterios diagnósticos estuvieron calibrados casi exclusivamente sobre observaciones pediátricas. La transición hacia un modelo dimensional de espectro permitió reconocer a miles de adultos cuyas características habían permanecido invisibilizadas bajo diagnósticos parciales o estrategias compensatorias.',
      },
      {
        id: 'sub-1-2',
        title: '1.2 Qué significa hablar de espectro multidimensional',
        content:
          'Cada adulto autista presenta un perfil singular en comunicación pragmática, reciprocidad socioemocional, procesamiento sensorial, flexibilidad cognitiva y regulación energética. Comprender esa diversidad impide caer en generalizaciones rígidas.',
      },
    ],
    reflectionQuestions: [
      '¿Qué mitos o representaciones simplificadas sobre el autismo hemos heredado en nuestro entorno educativo, clínico o comunitario?',
      '¿Cómo cambia nuestra mirada ética cuando comprendemos el autismo como una forma de neurodesarrollo y no como una patología que debe borrarse?',
    ],
  },
  {
    partId: 'part-1',
    number: 2,
    title: 'Neurodesarrollo y neurodiversidad',
    status: 'revisado',
    content: `El paradigma de la neurodiversidad, formulado inicialmente en el ámbito sociológico a finales de la década de 1990 por Judy Singer, propone reconocer la variación neurológica humana como parte natural de la biodiversidad biológica y cultural. Lejos de negar las dificultades reales que muchas personas autistas experimentan —particularmente cuando el entorno resulta sensorialmente hostil o socialmente inflexible—, este enfoque distingue entre la condición neurológica intrínseca y la discapacidad producida por barreras contextuales.

En el diálogo entre neuropsicología clínica y filosofía humanista, asumir una perspectiva neuroafirmativa significa sostener dos verdades simultáneas: el respeto innegociable a la identidad y dignidad de la persona autista, y la responsabilidad social y clínica de ofrecer apoyos concretos, ajustes razonables y acompañamiento riguroso cuando existen sufrimiento psíquico, sobrecarga o dificultades funcionales.`,
    reflectionQuestions: [
      '¿De qué manera pueden coexistir el rigor diagnóstico clínico y una postura respetuosa de la neurodiversidad?',
    ],
  },
  {
    partId: 'part-1',
    number: 3,
    title: 'Criterios diagnósticos actuales',
    status: 'borrador',
    content: `Tanto el DSM-5-TR (American Psychiatric Association, 2022) como la CIE-11 (Organización Mundial de la Salud) sitúan el trastorno del espectro autista dentro de los trastornos del neurodesarrollo, estructurando su identificación en torno a dos grandes dominios nucleares:

1. Dificultades persistentes en la comunicación social y en la interacción social en diversos contextos (reciprocidad socioemocional, comunicación no verbal integrada y desarrollo/mantenimiento de relaciones).
2. Patrones restrictivos y repetitivos de comportamiento, intereses o actividades (movimientos o habla estereotipados, insistencia en la monotonía o rutinas, intereses profundos y focalizados, e hiper o hiporreactividad a estímulos sensoriales).

En adultos, la evaluación clínica exige examinar no solo la conducta observable en el presente, sino también la historia evolutiva temprana y el esfuerzo interno invertido en compensar o enmascarar estas características.`,
    reflectionQuestions: [
      '¿Por qué los criterios actuales exigen valorar la historia evolutiva y no únicamente una lista aislada de rasgos presentes?',
    ],
  },
  {
    partId: 'part-1',
    number: 4,
    title: 'Diferencias individuales dentro del espectro',
    status: 'borrador',
    content: `Ninguna persona autista es idéntica a otra. Las variaciones en lenguaje expresivo, perfil intelectual, regulación sensorial, habilidades motoras, comorbilidades médicas o psiquiátricas y red de apoyo familiar generan trayectorias vitales profundamente distintas.

Asimismo, el nivel de apoyo requerido no es estático: un adulto con alto desempeño académico o laboral puede requerir apoyos específicos en la gestión del estrés sensorial, en transiciones vitales o en la organización doméstica, especialmente en momentos de crisis o desgaste prolongado.`,
  },
  {
    partId: 'part-2',
    number: 5,
    title: 'Diagnóstico tardío',
    status: 'revisado',
    content: `Llegar a la adultez sin haber recibido una comprensión adecuada del propio neurodesarrollo suele dejar una huella emocional profunda. Muchas personas adultas consultan por episodios recurrentes de ansiedad, agotamiento crónico, depresión o conflictos vinculares sin saber que detrás de su historia late una configuración autista no reconocida.

El diagnóstico tardío representa con frecuencia un punto de inflexión biográfico: permite reinterpretar décadas de incomprensión propia o ajena, aliviar la culpa por no responder a expectativas neurotípicas implícitas y construir estrategias de cuidado coherentes con la propia realidad neurológica.`,
    reflectionQuestions: [
      '¿Qué sentimientos ambivalentes (alivio, duelo por el pasado, reconstrucción identitaria) suelen acompañar al reconocimiento del autismo en la vida adulta?',
    ],
  },
  {
    partId: 'part-2',
    number: 6,
    title: 'Autismo en hombres y mujeres',
    status: 'borrador',
    content: `La investigación contemporánea ha documentado un sesgo histórico en la detección del autismo, construido mayoritariamente sobre muestras masculinas. En muchas mujeres y en personas socializadas bajo mayores demandas de adecuación relacional, las manifestaciones pueden expresarse mediante intereses socialmente aceptados, imitación deliberada de pares y una internalización silenciosa del malestar.

Reconocer estas diferencias fenomenológicas no implica crear categorías rígidas por sexo, sino afinar la sensibilidad clínica para observar cómo la cultura y las expectativas sociales modulan la expresión de un mismo neurodesarrollo.`,
  },
  {
    partId: 'part-2',
    number: 7,
    title: 'Camuflaje social',
    status: 'revisado',
    content: `El camuflaje social (masking o compensación) designa el conjunto de estrategias conscientes o semiautomáticas mediante las cuales una persona autista oculta rasgos propios, ensaya guiones conversacionales, fuerza el contacto visual o suprime movimientos autorregulatorios para evitar rechazo o sanciones sociales.

Estudios empíricos sobre camuflaje (como los desarrollados por Hull y colaboradores) señalan que, aunque estas estrategias pueden facilitar una adaptación superficial a corto plazo, su sostenimiento prolongado se asocia con un elevado costo psicológico: fatiga extrema, desconexión de la identidad auténtica, ansiedad anticipatoria y mayor vulnerabilidad al agotamiento autista.`,
    reflectionQuestions: [
      '¿Cuál es la diferencia clínica y existencial entre aprender habilidades comunicativas útiles y verse obligado a ocultar la propia identidad para ser aceptado?',
    ],
  },
  {
    partId: 'part-2',
    number: 8,
    title: 'Identidad y autoconocimiento',
    status: 'borrador',
    content: `Comprender el propio perfil neurocognitivo abre un proceso de resignificación identitaria. Quien durante años se definió a sí mismo como "defectuoso", "exagerado" o "inadaptado" comienza a descubrir coherencia en su sensibilidad, su necesidad de profundidad, su honestidad directa y sus ritmos de recuperación.`,
  },
  {
    partId: 'part-2',
    number: 9,
    title: 'Comunicación y relaciones interpersonales',
    status: 'borrador',
    content: `Las dificultades comunicativas en el autismo adulto no equivalen a desinterés afectivo. Con frecuencia responden a diferencias en la pragmática del lenguaje, la lectura de sobreentendidos implícitos y la sincronización bidireccional de la empatía —fenómeno descrito en la literatura reciente como el problema de la doble empatía.`,
  },
  {
    partId: 'part-2',
    number: 10,
    title: 'Procesamiento sensorial',
    status: 'borrador',
    content: `La hiperreactividad o hiporreactividad ante sonidos, luces fluorescentes, texturas, olores o estímulos interoceptivos condiciona directamente el bienestar cotidiano del adulto autista. Un entorno aparentemente neutro puede resultar abrumador y desencadenar fatiga neurosensorial severa.`,
  },
  {
    partId: 'part-2',
    number: 11,
    title: 'Funciones ejecutivas',
    status: 'pendiente',
    content: `Planificación, memoria de trabajo, iniciación de tareas, flexibilidad ante imprevistos y gestión del tiempo constituyen áreas clave de acompañamiento práctico para muchos adultos autistas, incluso cuando poseen altas competencias intelectuales en dominios específicos.`,
  },
  {
    partId: 'part-2',
    number: 12,
    title: 'Ansiedad, agotamiento y sobrecarga',
    status: 'pendiente',
    content: `El denominado burnout autista describe un estado prolongado de extenuación física, cognitiva y emocional derivado de demandas ambientales crónicas que exceden los recursos de regulación y recuperación de la persona.`,
  },
  {
    partId: 'part-3',
    number: 13,
    title: 'Evaluación psicológica',
    status: 'pendiente',
    content: `La evaluación del autismo en adultos debe ser integral, clínica, longitudinal y realizada por profesionales cualificados. Nunca debe reducirse a cuestionarios breves de internet ni a listas de verificación aisladas.`,
  },
  {
    partId: 'part-3',
    number: 14,
    title: 'Diagnóstico diferencial',
    status: 'pendiente',
    content: `Análisis clínico cuidadoso para distinguir o diferenciar el TEA respecto de fobia social, trastorno obsesivo-compulsivo, trastorno por déficit de atención e hiperactividad (TDAH), trastornos de personalidad o secuelas de trauma complejo.`,
  },
  {
    partId: 'part-3',
    number: 15,
    title: 'Comorbilidades',
    status: 'pendiente',
    content: `Revisión rigurosa de condiciones frecuentemente concurrentes en la adultez autista: trastornos de ansiedad, depresión, TDAH, alteraciones del sueño y condiciones médicas asociadas.`,
  },
  {
    partId: 'part-3',
    number: 16,
    title: 'Instrumentos de evaluación',
    status: 'pendiente',
    content: `Descripción contextualizada de entrevistas clínicas estructuradas, escalas de observación y cuestionarios complementarios utilizados dentro de una evaluación multidisciplinar ética.`,
  },
  {
    partId: 'part-3',
    number: 17,
    title: 'DSM-5-TR y CIE-11',
    status: 'pendiente',
    content: `Comparación técnica y práctica entre los sistemas diagnósticos internacionales vigentes, resaltando convergencias, especificadores de apoyo y criterios evolutivos.`,
  },
  {
    partId: 'part-3',
    number: 18,
    title: 'Acompañamiento psicológico',
    status: 'pendiente',
    content: `Principios de una psicoterapia adaptada a adultos autistas: claridad comunicativa, respeto por el perfil sensorial de consulta, validación de la experiencia interna y prevención del desgaste por camuflaje.`,
  },
  {
    partId: 'part-3',
    number: 19,
    title: 'Intervenciones y apoyos basados en evidencia',
    status: 'pendiente',
    content: `Revisión crítica de apoyos psicosociales, ajustes laborales y académicos, psicoeducación y estrategias de regulación orientadas a la calidad de vida, excluyendo prácticas coercitivas orientadas a la mera normalización superficial.`,
  },
  {
    partId: 'part-4',
    number: 20,
    title: 'Identidad y aceptación',
    status: 'pendiente',
    content: `Transitar desde la autoexigencia punitiva hacia una aceptación lúcida y compasiva de la propia arquitectura neuropsicológica.`,
  },
  {
    partId: 'part-4',
    number: 21,
    title: 'La experiencia de sentirse diferente',
    status: 'pendiente',
    content: `Lectura fenomenológica y existencial de la extrañeza, la soledad y la búsqueda de pertenencia en quienes han vivido sintiéndose extranjeros en los códigos cotidianos.`,
  },
  {
    partId: 'part-4',
    number: 22,
    title: 'Relaciones familiares',
    status: 'pendiente',
    content: `Dinámicas de pareja, parentalidad y vínculos familiares cuando uno o más miembros son adultos autistas: traducción mutua, acuerdos explícitos y cuidado compartido.`,
  },
  {
    partId: 'part-4',
    number: 23,
    title: 'Autonomía y proyecto de vida',
    status: 'pendiente',
    content: `Construcción de proyectos vocacionales, laborales y comunitarios sostenibles que integren fortalezas cognitivas y límites saludables.`,
  },
  {
    partId: 'part-4',
    number: 24,
    title: 'Neurodiversidad y dignidad humana',
    status: 'pendiente',
    content: `Fundamentación filosófica, ética y espiritual de la dignidad humana irreductible más allá de las métricas convencionales de productividad social.`,
  },
  {
    partId: 'part-5',
    number: 25,
    title: 'Casos ilustrativos ficticios',
    status: 'pendiente',
    content: `Nota ética: Todos los casos presentados en este capítulo serán composiciones ficticias con fines estrictamente pedagógicos, diseñadas para ilustrar procesos humanos sin exponer información real de ninguna persona.`,
  },
  {
    partId: 'part-5',
    number: 26,
    title: 'Preguntas de reflexión',
    status: 'pendiente',
    content: `Guía de preguntas reflexivas para lectores, familias y comunidades. Aclaración fundamental: estas preguntas fomentan la comprensión personal y dialogada; en ningún caso constituyen herramientas de autoevaluación clínica ni sustituyen un diagnóstico profesional.`,
  },
  {
    partId: 'part-5',
    number: 27,
    title: 'Orientaciones para familiares',
    status: 'pendiente',
    content: `Criterios prácticos de escucha, comunicación clara, respeto sensorial y acompañamiento amoroso para cónyuges, padres, hijos y redes cercanas.`,
  },
  {
    partId: 'part-5',
    number: 28,
    title: 'Consideraciones para profesionales',
    status: 'pendiente',
    content: `Recomendaciones éticas y metodológicas para psicólogos, médicos, educadores y acompañantes pastorales que desean ofrecer espacios verdaderamente accesibles.`,
  },
  {
    partId: 'part-5',
    number: 29,
    title: 'Glosario',
    status: 'borrador',
    content: `Neurodiversidad: Concepto que describe la variación natural en el funcionamiento neurológico y cognitivo de la especie humana.

Camuflaje social (Masking): Conjunto de esfuerzos conscientes o aprendidos mediante los cuales una persona autista oculta o compensa sus rasgos naturales para ajustarse a normas sociales mayoritarias.

Sobrecarga sensorial: Saturación del sistema nervioso provocada por estímulos ambientales intensos, simultáneos o sostenidos que superan la capacidad momentánea de procesamiento.

Agotamiento autista (Burnout): Estado de fatiga física, mental y emocional profunda derivado del esfuerzo sostenido de adaptación y camuflaje sin apoyos suficientes.`,
  },
  {
    partId: 'part-5',
    number: 30,
    title: 'Bibliografía científica',
    status: 'borrador',
    content: `Las referencias científicas verificadas vinculadas a esta obra en el módulo de Investigación Documental se compilan automáticamente en formato APA 7 en la sección bibliográfica final de cada exportación PDF.`,
  },
];

export const FLAGSHIP_BOOK: Book = {
  id: 'book-autismo-adultos',
  title: 'Comprender el autismo en adultos',
  subtitle: 'Una aproximación psicológica, clínica, social y humana',
  author: 'Pastor Psicólogo Jair Hernández',
  editorialLine: 'Autismo en adultos',
  libraryCategory: 'Neurodiversidad',
  status: 'en_elaboracion',
  coverImage: '/src/assets/images/cover_autismo_adultos_1797431321073.jpg',
  frontMatter: {
    legalPage:
      'JAIRRESTAURA EDITORIAL · Biblioteca de Psicología, Filosofía y Restauración Humana.\nDirección editorial: Pastor Psicólogo Jair Hernández.\nPrimera edición en desarrollo.\nNota ética y clínica: Esta obra promueve una comprensión rigurosa y humana del espectro autista en la adultez. No presenta el autismo como enfermedad que deba curarse ni propone ejercicios de autodiagnóstico clínico.',
    dedication:
      'A quienes transitaron durante años sintiéndose incomprendidos en silencio, buscando palabras justas para nombrar su propia forma de habitar el mundo; y a las familias y profesionales que eligen escuchar con humildad y rigor.',
    prologue:
      'Durante mucho tiempo, la literatura sobre el espectro autista concentró casi toda su atención en la niñez, dejando a miles de adultos frente a preguntas sin respuesta sobre su historia comunicativa, su cansancio social y su sensibilidad sensorial. Este libro nace en el cruce entre la psicología clínica, la neurodiversidad, la reflexión filosófica y el acompañamiento humano, con el deseo de ofrecer claridad académica sin perder calidez ni respeto por la dignidad de cada persona.',
    introduction:
      '«Leer, comprender y transformar la experiencia humana» resume el horizonte de JAIRRESTAURA EDITORIAL. A lo largo de cinco partes y treinta capítulos progresivos, esta obra examina qué es el espectro autista desde la evidencia contemporánea, cómo se manifiesta en la vida adulta —incluyendo el diagnóstico tardío y el camuflaje social—, cuáles son los criterios clínicos responsables de evaluación, y qué caminos existenciales y familiares favorecen la autonomía y la dignidad.',
    authorBiography: DEFAULT_SETTINGS.defaultAuthorBio,
  },
  parts: PARTS,
  chapters: CHAPTER_BLUEPRINTS.map((bp) => ({
    id: `ch-${bp.number}`,
    partId: bp.partId,
    number: bp.number,
    title: bp.title,
    status: bp.status,
    content: bp.content,
    subchapters: bp.subchapters ?? [],
    reflectionQuestions: bp.reflectionQuestions ?? [],
    images: [],
    linkedResourceIds: bp.number === 1 ? ['res-map-autismo'] : [],
    updatedAt: '2026-12-16T06:00:00.000Z',
  })),
  commercial: {
    isFree: false,
    priceLabel: 'Edición en preparación · Muestra gratuita disponible',
    externalPurchaseUrl: '',
    collectionName: 'Colección Neurodiversidad y Dignidad Humana',
    bundleTitle: 'Serie Comprensión Clínica y Acompañamiento',
    bonusDescription:
      'Incluye guía de orientación familiar y glosario conceptual descargable para lectura en dispositivos móviles.',
    bonusTitle: 'Guía introductoria de lectura respetuosa',
    bonusContent:
      'Recomendaciones clave para abordar la lectura de Comprender el autismo en adultos desde una ética neuroafirmativa y sin autodiagnósticos apresurados.',
    publicSummary:
      'Obra editorial de 30 capítulos en cinco partes que integra psicología clínica, neurodiversidad, evaluación diagnóstica ética, filosofía existencial y orientaciones prácticas para adultos autistas, familias y profesionales.',
    sampleChapterCount: 2,
  },
  createdAt: '2026-12-16T06:00:00.000Z',
  updatedAt: '2026-12-16T06:00:00.000Z',
};

export const SECONDARY_TEMPLATE_BOOK: Book = {
  id: 'book-trauma-restauracion',
  title: 'Trauma, apego y restauración humana',
  subtitle: 'Fundamentos psicológicos y acompañamiento integral de las heridas relacionales',
  author: 'Pastor Psicólogo Jair Hernández',
  editorialLine: 'Trauma, apego y relaciones humanas',
  libraryCategory: 'Restauración humana',
  status: 'publicado',
  coverImage: '/src/assets/images/cover_trauma_apego_1797431323915.jpg',
  frontMatter: {
    legalPage: DEFAULT_SETTINGS.defaultLegalNotice,
    dedication: 'A quienes reconstruyen con paciencia la confianza en sí mismos, en los otros y en el sentido de la vida.',
    prologue:
      'Esta monografía introductoria reúne principios esenciales de la teoría del apego, la neurobiología del estrés traumático y el acompañamiento humano respetuoso.',
    introduction:
      'El sufrimiento relacional deja huellas en la memoria corporal, en la regulación emocional y en la narrativa personal. Comprender estos mecanismos permite acompañar procesos de restauración con serenidad y fundamento clínico.',
    authorBiography: DEFAULT_SETTINGS.defaultAuthorBio,
  },
  parts: [
    {
      id: 'tr-part-1',
      romanNumeral: 'PARTE I',
      title: 'VÍNCULO Y HERIDA RELACIONAL',
      summary: 'Bases del apego humano y respuesta adaptativa ante experiencias adversas.',
    },
  ],
  chapters: [
    {
      id: 'tr-ch-1',
      partId: 'tr-part-1',
      number: 1,
      title: 'Apego temprano y seguridad relacional',
      status: 'completo',
      content:
        'La capacidad humana de regular la angustia nace originalmente dentro de vínculos suficientemente sensibles y previsibles. Cuando la disponibilidad afectiva falla de manera crónica, el organismo desarrolla estrategias protectoras que pueden prolongarse hasta la vida adulta.\n\nReconocer el sentido adaptativo de estas defensas transforma la mirada clínica: no preguntamos primero qué está roto en la persona, sino qué tuvo que aprender para sobrevivir emocionalmente.',
      subchapters: [],
      reflectionQuestions: [
        '¿Qué condiciones concretas favorecen la sensación de seguridad interpersonal en un proceso de acompañamiento?',
      ],
      images: [],
      linkedResourceIds: [],
      updatedAt: '2026-12-15T12:00:00.000Z',
    },
    {
      id: 'tr-ch-2',
      partId: 'tr-part-1',
      number: 2,
      title: 'Memoria traumática y reconstrucción del sentido',
      status: 'completo',
      content:
        'El proceso de restauración no consiste en olvidar la historia vivida, sino en integrar aquello que quedó fragmentado dentro de una narrativa segura, digna y abierta al futuro. La integración psicológica y la esperanza existencial caminan juntas cuando existe respeto por los tiempos de cada persona.',
      subchapters: [],
      reflectionQuestions: [],
      images: [],
      linkedResourceIds: [],
      updatedAt: '2026-12-15T12:00:00.000Z',
    },
  ],
  commercial: {
    isFree: true,
    priceLabel: 'Acceso abierto gratuito',
    externalPurchaseUrl: '',
    collectionName: 'Colección Restauración Humana',
    bundleTitle: 'Biblioteca Base JAIRRESTAURA',
    bonusDescription: 'Monografía digital descargable en PDF de acceso gratuito.',
    publicSummary:
      'Monografía introductoria sobre teoría del apego, impacto del trauma relacional y caminos éticos de restauración emocional y familiar.',
    sampleChapterCount: 2,
  },
  createdAt: '2026-12-10T10:00:00.000Z',
  updatedAt: '2026-12-15T12:00:00.000Z',
  publishedAt: '2026-12-15T12:00:00.000Z',
};

export const SEED_SOURCES: ResearchSource[] = [
  {
    id: 'src-apa-2022',
    bookId: 'book-autismo-adultos',
    chapterId: 'ch-3',
    title: 'Diagnostic and statistical manual of mental disorders (5th ed., text rev.)',
    authors: ['American Psychiatric Association'],
    year: 2022,
    sourceType: 'manual',
    journalOrPublisher: 'American Psychiatric Association Publishing',
    citationKind: 'referencia_general',
    epistemicType: 'evidencia_cientifica',
    excerpt:
      'Criterios diagnósticos actuales para el Trastorno del Espectro Autista, organizados en déficits persistentes en comunicación/interacción social y patrones restrictivos/repetitivos.',
    notes: 'Marco diagnóstico clínico estándar utilizado para la Parte I y Parte III.',
    verifiedByAuthor: true,
    createdAt: '2026-12-16T06:00:00.000Z',
  },
  {
    id: 'src-who-2019',
    bookId: 'book-autismo-adultos',
    chapterId: 'ch-17',
    title: 'International classification of diseases for mortality and morbidity statistics (11th Revision)',
    authors: ['World Health Organization'],
    year: 2019,
    sourceType: 'manual',
    journalOrPublisher: 'World Health Organization',
    url: 'https://icd.who.int/',
    citationKind: 'referencia_general',
    epistemicType: 'evidencia_cientifica',
    excerpt:
      'Clasificación CIE-11 del trastorno del espectro autista (6A02) con especificadores de desarrollo intelectual y lenguaje funcional.',
    notes: 'Base comparativa para el capítulo 17 (DSM-5-TR y CIE-11).',
    verifiedByAuthor: true,
    createdAt: '2026-12-16T06:00:00.000Z',
  },
  {
    id: 'src-singer-2017',
    bookId: 'book-autismo-adultos',
    chapterId: 'ch-2',
    title: 'NeuroDiversity: The birth of an idea',
    authors: ['Singer, J.'],
    year: 2017,
    sourceType: 'libro',
    journalOrPublisher: 'Autora independiente (tesis original de 1998)',
    citationKind: 'parafraseo',
    epistemicType: 'interpretacion',
    excerpt:
      'Conceptualización original del término neurodiversidad como marco sociológico para comprender las diferencias neurológicas humanas.',
    notes: 'Referencia fundacional para el capítulo 2 sobre neurodesarrollo y neurodiversidad.',
    verifiedByAuthor: true,
    createdAt: '2026-12-16T06:00:00.000Z',
  },
  {
    id: 'src-hull-2017',
    bookId: 'book-autismo-adultos',
    chapterId: 'ch-7',
    title: '"Putting on my best normal": Social camouflaging in adults with autism spectrum conditions',
    authors: ['Hull, L.', 'Petrides, K. V.', 'Allison, C.', 'Smith, P.', 'Baron-Cohen, S.', 'Lai, M.-C.', 'Mandy, W.'],
    year: 2017,
    sourceType: 'articulo',
    journalOrPublisher: 'Journal of Autism and Developmental Disorders',
    volumeIssue: '47(8)',
    pages: '2519-2534',
    citationKind: 'parafraseo',
    epistemicType: 'evidencia_cientifica',
    excerpt:
      'Investigación cualitativa y empírica sobre motivaciones, técnicas y consecuencias psicológicas del camuflaje social en adultos autistas.',
    notes: 'Sustento directo para el capítulo 7 sobre camuflaje social y agotamiento.',
    verifiedByAuthor: true,
    createdAt: '2026-12-16T06:00:00.000Z',
  },
  {
    id: 'src-silberman-2015',
    bookId: 'book-autismo-adultos',
    chapterId: 'ch-1',
    title: 'NeuroTribes: The legacy of autism and the future of neurodiversity',
    authors: ['Silberman, S.'],
    year: 2015,
    sourceType: 'libro',
    journalOrPublisher: 'Avery / Penguin Random House',
    citationKind: 'parafraseo',
    epistemicType: 'interpretacion',
    excerpt:
      'Recorrido histórico sobre cómo evolucionó la comprensión clínica y social del autismo durante el siglo XX y el surgimiento de la comunidad neurodiversa.',
    notes: 'Contexto histórico para el capítulo 1.',
    verifiedByAuthor: true,
    createdAt: '2026-12-16T06:00:00.000Z',
  },
];

export const SEED_CONCEPT_RESOURCES: ConceptResource[] = [
  {
    id: 'res-map-autismo',
    bookId: 'book-autismo-adultos',
    chapterId: 'ch-1',
    type: 'mapa_conceptual',
    title: 'Arquitectura comprensiva del autismo en adultos',
    description:
      'Mapa conceptual articulador de las dimensiones neurobiológica, clínica, relacional y existencial de la obra.',
    nodes: [
      { id: 'n-root', label: 'Autismo en Adultos', sublabel: 'Espectro del neurodesarrollo', x: 360, y: 185, level: 'central' },
      { id: 'n-1', label: 'Neurodiversidad', sublabel: 'Variación humana y dignidad', x: 130, y: 75, level: 'primario' },
      { id: 'n-2', label: 'Expresión Adulta', sublabel: 'Camuflaje y diagnóstico tardío', x: 590, y: 75, level: 'primario' },
      { id: 'n-3', label: 'Evaluación Clínica', sublabel: 'DSM-5-TR · CIE-11 · Diferencial', x: 130, y: 295, level: 'primario' },
      { id: 'n-4', label: 'Sentido y Apoyos', sublabel: 'Autonomía y familia', x: 590, y: 295, level: 'primario' },
    ],
    edges: [
      { id: 'e-1', from: 'n-root', to: 'n-1', relation: 'marco ético' },
      { id: 'e-2', from: 'n-root', to: 'n-2', relation: 'trayectoria' },
      { id: 'e-3', from: 'n-root', to: 'n-3', relation: 'rigor diagnóstico' },
      { id: 'e-4', from: 'n-root', to: 'n-4', relation: 'acompañamiento' },
    ],
    createdAt: '2026-12-16T06:00:00.000Z',
    updatedAt: '2026-12-16T06:00:00.000Z',
  },
  {
    id: 'res-table-dsm-cie',
    bookId: 'book-autismo-adultos',
    chapterId: 'ch-17',
    type: 'cuadro_comparativo',
    title: 'Comparación conceptual: Modelo de déficit vs. Modelo neuroafirmativo con rigor clínico',
    description: 'Cuadro didáctico de apoyo para el Módulo de Comprensión Clínica y Existencial.',
    tableHeaders: ['Dimensión', 'Enfoque reduccionista clásico', 'Enfoque clínico neuroafirmativo'],
    tableRows: [
      ['Concepción base', 'Déficit que debe normalizarse externamente', 'Configuración del neurodesarrollo con fortalezas y necesidades de apoyo'],
      ['Camuflaje social', 'Interpretado como "buena adaptación"', 'Evaluado por su costo emocional y riesgo de agotamiento'],
      ['Meta del acompañamiento', 'Imitación de conductas neurotípicas', 'Bienestar integral, autonomía, regulación sensorial y vínculos auténticos'],
    ],
    createdAt: '2026-12-16T06:00:00.000Z',
    updatedAt: '2026-12-16T06:00:00.000Z',
  },
];
