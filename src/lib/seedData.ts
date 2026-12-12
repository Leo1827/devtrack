import { Activity, EvaluationItem, Phase, ProjectItem, ResourceItem, SettingsConfig, WeekSeed } from '@/types/devtrack';

export const PHASES: Phase[] = [
  { id: 1, name: 'FASE 1 — FORTALECIMIENTO DE JAVA Y POO', short: 'Fase 1: Java & POO', weeks: [1, 5] },
  { id: 2, name: 'FASE 2 — BASES DE DATOS Y ARQUITECTURA', short: 'Fase 2: BD & Arquitectura', weeks: [6, 9] },
  { id: 3, name: 'FASE 3 — WEB Y SPRING BOOT', short: 'Fase 3: Web & Spring Boot', weeks: [10, 15] },
  { id: 4, name: 'FASE 4 — SEGURIDAD Y TESTING', short: 'Fase 4: Seguridad & Testing', weeks: [16, 21] },
  { id: 5, name: 'FASE 5 — DEVOPS Y CLOUD', short: 'Fase 5: DevOps & Cloud', weeks: [22, 26] },
  { id: 6, name: 'FASE 6 — ARQUITECTURA AVANZADA', short: 'Fase 6: Arquitectura Avanzada', weeks: [27, 32] },
  { id: 7, name: 'FASE 7 — ESPECIALIZACIÓN', short: 'Fase 7: Especialización', weeks: [33, 34] },
  { id: 8, name: 'FASE 8 — PROYECTO Y EMPLEABILIDAD', short: 'Fase 8: Proyecto Final & Empleo', weeks: [35, 36] }
];

export const WEEKS_DATA: WeekSeed[] = [
  {
    week: 1, phaseId: 1, category: 'Java Core',
    topic: 'Abstracción, herencia y polimorfismo',
    items: [
      'Abstracción, clases abstractas y métodos abstractos',
      'Interfaces',
      'Herencia, extends y super',
      'Polimorfismo y sobrescritura',
      'Encapsulamiento',
      'Proyecto: sistema de empleados'
    ]
  },
  {
    week: 2, phaseId: 1, category: 'Java Core',
    topic: 'Collections y estructuras de datos',
    items: [
      'Arrays',
      'ArrayList y LinkedList',
      'HashSet y TreeSet',
      'HashMap y TreeMap',
      'Iteradores, Comparator y Comparable',
      'Proyecto: gestor de clientes'
    ]
  },
  {
    week: 3, phaseId: 1, category: 'Java Funcional',
    topic: 'Java avanzado y programación funcional',
    items: [
      'Genéricos',
      'Lambdas',
      'Streams',
      'Optional',
      'Anotaciones, enumeraciones y clases utilitarias',
      'Proyecto: procesamiento de clientes y transacciones'
    ]
  },
  {
    week: 4, phaseId: 1, category: 'Java Core',
    topic: 'Excepciones y depuración',
    items: [
      'Checked y unchecked exceptions',
      'try, catch, finally, throw y throws',
      'Excepciones personalizadas',
      'Debugger de IntelliJ',
      'Clean Code',
      'Refactorización'
    ]
  },
  {
    week: 5, phaseId: 1, category: 'Arquitectura Software',
    topic: 'GRASP, SOLID y responsabilidades',
    items: [
      'SOLID completo',
      'Experto en Información',
      'Creador',
      'Controlador',
      'Alta Cohesión y Bajo Acoplamiento',
      'Polimorfismo, Indirección y Fabricación Pura',
      'Proyecto de refactorización'
    ]
  },
  {
    week: 6, phaseId: 2, category: 'Bases de Datos',
    topic: 'Fundamentos de bases de datos',
    items: [
      'Conceptos de BD y SGBD',
      'Modelo entidad-relación',
      'Entidades y atributos',
      'PK y FK',
      'Normalización 1FN, 2FN y 3FN',
      'Diseño de base de datos'
    ]
  },
  {
    week: 7, phaseId: 2, category: 'PostgreSQL / SQL',
    topic: 'SQL y PostgreSQL',
    items: [
      'Instalación de PostgreSQL',
      'DDL',
      'DML',
      'SELECT y filtros',
      'INNER JOIN, LEFT JOIN y RIGHT JOIN',
      'Subconsultas y agregaciones'
    ]
  },
  {
    week: 8, phaseId: 2, category: 'PostgreSQL / SQL',
    topic: 'SQL profesional',
    items: [
      'Índices',
      'Transacciones y TCL',
      'ACID',
      'Vistas',
      'Procedimientos almacenados',
      'Bloqueos y concurrencia',
      'Proyecto de inventario'
    ]
  },
  {
    week: 9, phaseId: 2, category: 'JPA / Hibernate',
    topic: 'Arquitectura y persistencia',
    items: [
      'Arquitectura por capas',
      'JDBC',
      'ORM',
      'JPA',
      'Entidades',
      'Relaciones',
      'Hibernate y CRUD'
    ]
  },
  {
    week: 10, phaseId: 3, category: 'Web & HTTP',
    topic: 'Fundamentos Web',
    items: [
      'Cliente-servidor',
      'HTTP y HTTPS',
      'GET, POST, PUT, PATCH y DELETE',
      'Códigos de estado HTTP',
      'JSON, headers y parámetros',
      'Postman',
      'Conceptos de Servlets y JSP'
    ]
  },
  {
    week: 11, phaseId: 3, category: 'Spring Boot',
    topic: 'Introducción a Spring Boot',
    items: [
      'Spring Framework',
      'Spring Initializr',
      'Maven',
      'Estructura del proyecto',
      'Anotaciones',
      'Controllers',
      'Primera API REST'
    ]
  },
  {
    week: 12, phaseId: 3, category: 'Spring Boot',
    topic: 'Arquitectura multicapas',
    items: [
      'MVC',
      'Controller',
      'Service',
      'Repository',
      'IoC',
      'Inyección de dependencias',
      'application.properties y YAML'
    ]
  },
  {
    week: 13, phaseId: 3, category: 'JPA / Hibernate',
    topic: 'Spring Data JPA',
    items: [
      'Entity',
      'JpaRepository',
      'Relaciones OneToOne y ManyToOne',
      'OneToMany y ManyToMany',
      'DTO',
      'CRUD completo'
    ]
  },
  {
    week: 14, phaseId: 3, category: 'Spring Boot',
    topic: 'APIs REST profesionales',
    items: [
      'Endpoints',
      'PUT vs PATCH',
      'Idempotencia',
      'Bean Validation',
      'Excepciones globales',
      'Paginación y filtros'
    ]
  },
  {
    week: 15, phaseId: 3, category: 'Spring Boot',
    topic: 'Documentación y calidad',
    items: [
      'Postman',
      'Swagger y OpenAPI',
      'Logs y SLF4J',
      'Variables de entorno',
      'Perfiles',
      'Despliegue inicial'
    ]
  },
  {
    week: 16, phaseId: 4, category: 'Spring Security',
    topic: 'Spring Security',
    items: [
      'Fundamentos de seguridad',
      'Autenticación y autorización',
      'SecurityFilterChain',
      'Roles y permisos',
      'JWT',
      'Login y registro'
    ]
  },
  {
    week: 17, phaseId: 4, category: 'Spring Security',
    topic: 'Seguridad avanzada',
    items: [
      'BCrypt',
      'Refresh Tokens',
      'CORS y CSRF',
      'OAuth 2.0',
      'Keycloak',
      'Integración de seguridad'
    ]
  },
  {
    week: 18, phaseId: 4, category: 'Testing',
    topic: 'Testing',
    items: [
      'Pruebas de software',
      'JUnit 5',
      'Pruebas unitarias',
      'Mockito',
      'MockMvc',
      'Pruebas de integración'
    ]
  },
  {
    week: 19, phaseId: 4, category: 'Testing',
    topic: 'TDD y calidad',
    items: [
      'Red, Green, Refactor',
      'Cobertura',
      'Pruebas de excepciones',
      'Testing de repositorios',
      'PostgreSQL en integración',
      'Refactorización'
    ]
  },
  {
    week: 20, phaseId: 4, category: 'Git & DevOps',
    topic: 'Git y GitHub',
    items: [
      'Git básico',
      'Branches y merge',
      'Pull Requests',
      'GitFlow',
      'Trunk Based Development',
      'GitHub Actions'
    ]
  },
  {
    week: 21, phaseId: 4, category: 'Metodologías Ágiles',
    topic: 'Scrum',
    items: [
      'Metodologías ágiles',
      'Roles de Scrum',
      'Sprint Planning',
      'Daily Scrum',
      'Sprint Review',
      'Sprint Retrospective',
      'Product Backlog',
      'Definition of Ready y Definition of Done'
    ]
  },
  {
    week: 22, phaseId: 5, category: 'Linux & Cloud',
    topic: 'Linux y terminal',
    items: [
      'Sistema de archivos',
      'Comandos Linux',
      'Procesos y servicios',
      'Variables de entorno',
      'SSH',
      'Ejecutar Java en Linux'
    ]
  },
  {
    week: 23, phaseId: 5, category: 'Docker',
    topic: 'Docker',
    items: [
      'Contenedores',
      'Imágenes',
      'Dockerfile',
      'Volúmenes y redes',
      'Docker Compose',
      'Contenerizar Spring Boot y PostgreSQL'
    ]
  },
  {
    week: 24, phaseId: 5, category: 'Git & DevOps',
    topic: 'CI/CD',
    items: [
      'CI/CD',
      'GitHub Actions',
      'Pipelines',
      'Imágenes Docker automáticas',
      'Secretos',
      'Despliegue'
    ]
  },
  {
    week: 25, phaseId: 5, category: 'Linux & Cloud',
    topic: 'Cloud',
    items: [
      'Cloud Computing',
      'IaaS, PaaS y SaaS',
      'AWS',
      'EC2',
      'S3',
      'IAM'
    ]
  },
  {
    week: 26, phaseId: 5, category: 'Linux & Cloud',
    topic: 'Cloud avanzado',
    items: [
      'Entornos cloud',
      'Despliegue Java',
      'Bases de datos administradas',
      'Variables y secretos',
      'Logs y monitoreo',
      'Despliegue completo'
    ]
  },
  {
    week: 27, phaseId: 6, category: 'Arquitectura Software',
    topic: 'Patrones de diseño',
    items: [
      'Singleton',
      'Factory',
      'Builder',
      'Adapter',
      'Decorator',
      'Strategy',
      'Observer',
      'Repository'
    ]
  },
  {
    week: 28, phaseId: 6, category: 'Microservicios',
    topic: 'Microservicios',
    items: [
      'Monolitos',
      'Microservicios',
      'Ventajas y desventajas',
      'Dominios',
      'Comunicación',
      'Diseño distribuido'
    ]
  },
  {
    week: 29, phaseId: 6, category: 'Microservicios',
    topic: 'Spring Cloud',
    items: [
      'Spring Cloud',
      'API Gateway',
      'Service Registry',
      'Service Discovery',
      'Eureka',
      'OpenFeign'
    ]
  },
  {
    week: 30, phaseId: 6, category: 'Microservicios',
    topic: 'Resiliencia',
    items: [
      'Balanceo de carga',
      'Circuit Breaker',
      'Resilience4j',
      'Retry',
      'Timeout',
      'Fallback',
      'Configuración centralizada'
    ]
  },
  {
    week: 31, phaseId: 6, category: 'Java Core',
    topic: 'Concurrencia',
    items: [
      'Procesos e hilos',
      'Threads',
      'Runnable',
      'Sincronización',
      'ExecutorService',
      'CompletableFuture',
      'Virtual Threads'
    ]
  },
  {
    week: 32, phaseId: 6, category: 'Microservicios',
    topic: 'Protocolos',
    items: [
      'REST',
      'WebSockets',
      'gRPC',
      'Protocol Buffers',
      'AMQP',
      'RabbitMQ',
      'Comunicación asíncrona'
    ]
  },
  {
    week: 33, phaseId: 7, category: 'NoSQL & Caché',
    topic: 'NoSQL y caché',
    items: [
      'SQL vs NoSQL',
      'MongoDB',
      'CRUD',
      'CAP',
      'BASE',
      'Redis',
      'Caché'
    ]
  },
  {
    week: 34, phaseId: 7, category: 'Rendimiento & IA',
    topic: 'Rendimiento e IA',
    items: [
      'Optimización SQL',
      'Índices',
      'N+1',
      'Lazy y Eager Loading',
      'Spring AI',
      'APIs de IA',
      'Embeddings',
      'RAG'
    ]
  },
  {
    week: 35, phaseId: 8, category: 'Proyecto Final',
    topic: 'Proyecto Empresarial Parte 1 — Arquitectura y Desarrollo',
    items: [
      'Requerimientos',
      'UML',
      'Arquitectura',
      'DER',
      'Backend',
      'Seguridad',
      'Testing',
      'Swagger',
      'Docker'
    ]
  },
  {
    week: 36, phaseId: 8, category: 'Proyecto Final',
    topic: 'Proyecto Empresarial Parte 2 — Producción y Empleabilidad',
    items: [
      'CI/CD',
      'Despliegue',
      'Logs',
      'Rendimiento',
      'README',
      'Documentación',
      'Entrevistas Java',
      'Presentación final'
    ]
  }
];

export function getDefaultSettings(): SettingsConfig {
  return {
    studentName: 'Mileer León',
    startDate: '2026-12-12',
    endDate: '2027-08-20',
    dailyTargetHours: 2.5,
    studyDays: [1, 2, 3, 4, 5, 6],
    theme: 'dark',
    notificationsEnabled: true
  };
}

export function scheduleActivities(rawActivities: Activity[], settings: SettingsConfig): Activity[] {
  const startParts = settings.startDate.split('-').map(Number);
  let cursor = new Date(startParts[0], startParts[1] - 1, startParts[2]);
  const validDays =
    settings.studyDays && settings.studyDays.length > 0 ? settings.studyDays : [1, 2, 3, 4, 5, 6];

  const moveToNextStudyDay = (d: Date) => {
    let guard = 0;
    while (!validDays.includes(d.getDay()) && guard < 14) {
      d.setDate(d.getDate() + 1);
      guard++;
    }
    return d;
  };

  const formatISO = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const byWeek: Record<number, Activity[]> = {};
  rawActivities.forEach((act) => {
    if (!byWeek[act.week]) byWeek[act.week] = [];
    byWeek[act.week].push(act);
  });

  const scheduled: Activity[] = [];
  const weeks = Object.keys(byWeek)
    .map(Number)
    .sort((a, b) => a - b);

  weeks.forEach((weekNum) => {
    const list = byWeek[weekNum];
    const studyDaysInWeek = validDays.length;
    list.forEach((act, idx) => {
      const dayOffsetInWeek = Math.floor((idx / list.length) * studyDaysInWeek);
      if (idx > 0 && dayOffsetInWeek > Math.floor(((idx - 1) / list.length) * studyDaysInWeek)) {
        cursor.setDate(cursor.getDate() + 1);
      }
      cursor = moveToNextStudyDay(cursor);
      const dateStr = formatISO(cursor);
      const monthIndex = Math.ceil(weekNum / 4);
      scheduled.push({
        ...act,
        month: Math.min(monthIndex, 9),
        scheduledDate: act.customDate ? act.scheduledDate : dateStr
      });
    });
    cursor.setDate(cursor.getDate() + 1);
  });

  return scheduled;
}

export function buildSeedActivities(settings: SettingsConfig = getDefaultSettings()): Activity[] {
  const list: Activity[] = [];
  let counter = 1;

  WEEKS_DATA.forEach((w) => {
    const phaseObj = PHASES.find((p) => p.id === w.phaseId);
    w.items.forEach((title, idx) => {
      const isProject = title.toLowerCase().includes('proyecto');
      const estimatedHours = isProject ? 4 : w.items.length <= 6 ? 2.5 : 2;
      const practiceTask = isProject
        ? `Construir e integrar el entregable práctico "${title}" en IntelliJ IDEA con estructura limpia y pruebas funcionales.`
        : `Implementar ejercicios prácticos y ejemplos ejecutables sobre "${title}" aplicando buenas prácticas de ${w.category}.`;

      list.push({
        id: `act-${String(counter).padStart(3, '0')}`,
        phaseId: w.phaseId,
        phaseName: phaseObj ? phaseObj.name : `Fase ${w.phaseId}`,
        week: w.week,
        month: Math.min(9, Math.ceil(w.week / 4)),
        topic: w.topic,
        title,
        theoryTopic: `${w.topic} — Fundamentos de ${title}`,
        practiceActivity: practiceTask,
        description: `Tema: ${w.topic}. Práctica: ${practiceTask}`,
        category: w.category,
        estimatedHours,
        actualHours: 0,
        status: 'Pendiente',
        priority: isProject ? 'Alta' : idx === 0 ? 'Alta' : 'Media',
        difficulty: w.week <= 10 ? 'Básica' : w.week <= 26 ? 'Intermedia' : 'Avanzada',
        scheduledDate: '',
        completedDate: null,
        notes: '',
        resourceUrl: '',
        customDate: false,
        sortOrder: counter
      });
      counter++;
    });
  });

  return scheduleActivities(list, settings);
}

export function buildSeedProjects(): ProjectItem[] {
  return [
    {
      id: 'proj-1',
      title: 'Proyecto 1: Sistema de empleados en Java',
      description:
        'Aplicación de consola aplicando abstracción, herencia, polimorfismo y cálculo de nómina por tipo de contrato.',
      objectives: 'Dominar jerarquía de clases, interfaces, sobrescritura de métodos y encapsulamiento.',
      technologies: ['Java 21', 'POO', 'Collections'],
      tasks: [
        'Diseñar clase abstracta Empleado',
        'Implementar subclases Asalariado y PorHoras',
        'Crear interfaz Bonificable',
        'Pruebas en consola'
      ],
      status: 'Pendiente',
      startDate: '2026-12-12',
      endDate: '',
      repoUrl: '',
      evidence: '',
      notes: '',
      sortOrder: 1
    },
    {
      id: 'proj-2',
      title: 'Proyecto 2: Gestor de clientes con Collections',
      description:
        'Sistema de gestión, búsqueda, filtrado y ordenamiento de clientes y transacciones usando Streams y mapas.',
      objectives: 'Aplicar estructuras de datos óptimas, Comparator, Lambdas y Optional.',
      technologies: ['Java 21', 'Collections', 'Streams API', 'Optional'],
      tasks: [
        'Estructura HashMap/TreeSet',
        'Ordenamiento personalizado',
        'Pipeline de filtros con Streams',
        'Manejo de excepciones'
      ],
      status: 'Pendiente',
      startDate: '2026-12-19',
      endDate: '',
      repoUrl: '',
      evidence: '',
      notes: '',
      sortOrder: 2
    },
    {
      id: 'proj-3',
      title: 'Proyecto 3: Sistema de inventario SQL',
      description:
        'Base de datos relacional normalizada en PostgreSQL con índices, vistas, procedimientos y control transaccional ACID.',
      objectives: 'Modelar DER en 3FN y ejecutar consultas complejas con joins, subconsultas y bloqueos.',
      technologies: ['PostgreSQL', 'SQL', 'DDL/DML', 'ACID'],
      tasks: [
        'Diagrama Entidad-Relación',
        'Scripts DDL y restricciones',
        'Vistas y procedimientos almacenados',
        'Pruebas de concurrencia'
      ],
      status: 'Pendiente',
      startDate: '2027-01-25',
      endDate: '',
      repoUrl: '',
      evidence: '',
      notes: '',
      sortOrder: 3
    },
    {
      id: 'proj-4',
      title: 'Proyecto 4: API REST con Spring Boot',
      description:
        'API RESTful multicapa con Spring Data JPA, validaciones Bean Validation, manejo global de excepciones y OpenAPI.',
      objectives: 'Construir un backend desacoplado con DTOs, paginación y documentación Swagger.',
      technologies: ['Java', 'Spring Boot', 'Spring Data JPA', 'PostgreSQL', 'Swagger'],
      tasks: [
        'Arquitectura Controller-Service-Repository',
        'Mapeo de entidades y relaciones',
        'ControllerAdvice global',
        'Documentación OpenAPI'
      ],
      status: 'Pendiente',
      startDate: '2027-02-22',
      endDate: '',
      repoUrl: '',
      evidence: '',
      notes: '',
      sortOrder: 4
    },
    {
      id: 'proj-5',
      title: 'Proyecto 5: Sistema de autenticación JWT',
      description:
        'Módulo completo de seguridad stateless con Spring Security, roles, encriptación BCrypt y Refresh Tokens.',
      objectives: 'Proteger endpoints mediante filtros personalizados y control de acceso basado en roles.',
      technologies: ['Spring Security', 'JWT', 'BCrypt', 'OAuth 2.0'],
      tasks: [
        'Configurar SecurityFilterChain',
        'Endpoints de registro y login',
        'Generación y validación JWT',
        'Flujo de Refresh Token'
      ],
      status: 'Pendiente',
      startDate: '2027-03-29',
      endDate: '',
      repoUrl: '',
      evidence: '',
      notes: '',
      sortOrder: 5
    },
    {
      id: 'proj-6',
      title: 'Proyecto 6: API testeada con JUnit y Mockito',
      description:
        'Suite de pruebas unitarias y de integración aplicando TDD, mocks de servicios y validación de controladores con MockMvc.',
      objectives: 'Alcanzar alta cobertura de código y garantizar estabilidad ante regresiones.',
      technologies: ['JUnit 5', 'Mockito', 'MockMvc', 'PostgreSQL'],
      tasks: [
        'Tests unitarios de capa Service',
        'Tests de integración con MockMvc',
        'Pruebas de excepciones',
        'Reporte de cobertura'
      ],
      status: 'Pendiente',
      startDate: '2027-04-12',
      endDate: '',
      repoUrl: '',
      evidence: '',
      notes: '',
      sortOrder: 6
    },
    {
      id: 'proj-7',
      title: 'Proyecto 7: Aplicación Dockerizada y desplegada',
      description:
        'Empaquetado multi-stage de aplicación Spring Boot junto a PostgreSQL con Docker Compose y pipeline CI/CD en GitHub Actions.',
      objectives: 'Automatizar construcción, pruebas y despliegue en entorno Linux/Cloud.',
      technologies: ['Docker', 'Docker Compose', 'GitHub Actions', 'Linux', 'AWS'],
      tasks: [
        'Crear Dockerfile optimizado',
        'Orquestar app + BD en Compose',
        'Workflow CI/CD',
        'Despliegue en servidor cloud'
      ],
      status: 'Pendiente',
      startDate: '2027-05-10',
      endDate: '',
      repoUrl: '',
      evidence: '',
      notes: '',
      sortOrder: 7
    },
    {
      id: 'proj-8',
      title: 'Proyecto 8: Arquitectura de microservicios',
      description:
        'Ecosistema distribuido con API Gateway, Eureka Service Discovery, OpenFeign, Resilience4j y mensajería con RabbitMQ.',
      objectives: 'Diseñar servicios desacoplados, tolerantes a fallos y con comunicación síncrona y asíncrona.',
      technologies: ['Spring Cloud', 'Eureka', 'API Gateway', 'Resilience4j', 'RabbitMQ'],
      tasks: [
        'Configurar Eureka Server y Gateway',
        'Comunicar servicios con OpenFeign',
        'Implementar Circuit Breaker',
        'Eventos con RabbitMQ'
      ],
      status: 'Pendiente',
      startDate: '2027-06-21',
      endDate: '',
      repoUrl: '',
      evidence: '',
      notes: '',
      sortOrder: 8
    },
    {
      id: 'proj-9',
      title: 'Proyecto 9: Sistema empresarial final Mileer Business Management',
      description:
        'Plataforma empresarial integral con arquitectura limpia, seguridad JWT, caché Redis, pruebas automatizadas, Docker y CI/CD.',
      objectives: 'Consolidar el portafolio profesional demostrando nivel listo para producción.',
      technologies: ['Java', 'Spring Boot', 'PostgreSQL', 'Redis', 'Spring Security', 'Docker', 'CI/CD'],
      tasks: [
        'Levantamiento UML y DER',
        'Desarrollo Backend y Seguridad',
        'Suite de Testing y Swagger',
        'Despliegue Cloud y Documentación'
      ],
      status: 'Pendiente',
      startDate: '2027-08-02',
      endDate: '',
      repoUrl: '',
      evidence: '',
      notes: '',
      sortOrder: 9
    }
  ];
}

export function buildSeedResources(): ResourceItem[] {
  return [
    {
      id: 'res-1',
      title: 'Documentación Oficial Java 21 (Oracle)',
      category: 'Java Core',
      url: 'https://docs.oracle.com/en/java/javase/21/',
      notes: 'Referencia oficial de API, Streams y Virtual Threads.'
    },
    {
      id: 'res-2',
      title: 'Spring Boot Reference Documentation',
      category: 'Spring Boot',
      url: 'https://docs.spring.io/spring-boot/docs/current/reference/html/',
      notes: 'Guía oficial de configuración, Web, Data y Actuator.'
    },
    {
      id: 'res-3',
      title: 'PostgreSQL Official Docs',
      category: 'PostgreSQL / SQL',
      url: 'https://www.postgresql.org/docs/',
      notes: 'Consultas, índices, transacciones y optimización.'
    },
    {
      id: 'res-4',
      title: 'Spring Security Architecture',
      category: 'Spring Security',
      url: 'https://docs.spring.io/spring-security/reference/',
      notes: 'Filtros, JWT, OAuth2 y buenas prácticas.'
    },
    {
      id: 'res-5',
      title: 'Docker Docs & Best Practices',
      category: 'Docker',
      url: 'https://docs.docker.com/',
      notes: 'Construcción de imágenes multi-stage y Docker Compose.'
    }
  ];
}

export function buildSeedEvaluations(): EvaluationItem[] {
  return [];
}
