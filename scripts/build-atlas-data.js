// Builds data/atlas-data.json, the single data file the site loads, from the course sources:
// js/course-curriculum.js, js/course-examples.js, the module
// catalog in data/module-catalog.json and the vetted YouTube links in data/course-videos.json.
// Run: npm run build:data (also part of npm run build:site).
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const load = (f, key) => { const sb = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), sb); return sb.window[key]; };
const cur = load('js/course-curriculum.js', 'COURSE_CURRICULUM');
const ex = load('js/course-examples.js', 'COURSE_EXAMPLES').modules;
const { modules: catalog, PUBLISHED_TRACKS } = require('./lib/catalog').loadCatalog();
const byId = Object.fromEntries(catalog.map((m) => [m.id, m]));

const TRACK_META = {
  python: { title: { en: 'Intro to Programming with Python', es: 'Introducción a la programación con Python' }, icon: 'Py', level: 'beginner',
    blurb: { en: 'A true first course: print, variables, decisions, loops, functions, lists and dictionaries, all in runnable Python.', es: 'Un verdadero primer curso: print, variables, decisiones, ciclos, funciones, listas y diccionarios, todo en Python ejecutable.' } },
  cli: { title: { en: 'Command Line & Linux', es: 'Línea de comandos y Linux' }, icon: '$_', level: 'beginner',
    blurb: { en: 'Move around the file system, search and combine text with pipes, handle permissions and PATH, and automate with shell scripts.', es: 'Muévete por el sistema de archivos, busca y combina texto con tuberías, maneja permisos y PATH, y automatiza con scripts de shell.' } },
  web: { title: { en: 'Web Basics: HTML, CSS & JavaScript', es: 'Web básica: HTML, CSS y JavaScript' }, icon: '</>', level: 'beginner',
    blurb: { en: 'Build real pages and see them live: structure with HTML, style with CSS, interactivity with JavaScript, then publish your site.', es: 'Construye páginas reales y míralas en vivo: estructura con HTML, estilo con CSS, interactividad con JavaScript y luego publica tu sitio.' } },
  sql: { title: { en: 'SQL & Databases', es: 'SQL y bases de datos' }, icon: 'DB', level: 'beginner',
    blurb: { en: 'Store and query data with real SQLite: SELECT and WHERE, grouping and totals, joins across tables, and designing a database that keeps data correct.', es: 'Guarda y consulta datos con SQLite real: SELECT y WHERE, agrupar y totalizar, joins entre tablas y diseñar una base de datos que mantenga los datos correctos.' } },
  'how-computers-work': { title: { en: 'How Computers Work', es: 'Cómo funcionan las computadoras' }, icon: '01', level: 'beginner',
    blurb: { en: 'Bits and bytes, how text, images and sound become numbers, logic gates up to a working CPU, and what the OS and the internet do with your code.', es: 'Bits y bytes, cómo el texto, las imágenes y el sonido se vuelven números, de las compuertas lógicas a una CPU y qué hacen el SO e internet con tu código.' } },
  cybersecurity: { title: { en: 'Cybersecurity Fundamentals', es: 'Fundamentos de ciberseguridad' }, icon: '🛡', level: 'beginner',
    blurb: { en: 'Passwords and two-factor login, encryption from Caesar to HTTPS, how phishing, SQL injection and XSS work, and the habits that stop them.', es: 'Contraseñas e inicio de sesión en dos pasos, cifrado de César a HTTPS, cómo funcionan el phishing, la inyección SQL y el XSS, y los hábitos que los detienen.' } },
  ai: { title: { en: 'AI Fundamentals', es: 'Fundamentos de inteligencia artificial' }, icon: 'AI', level: 'beginner',
    blurb: { en: 'What AI really is, models you build in plain Python, a neural network trained from scratch, and how language models work and how to use them well.', es: 'Qué es realmente la IA, modelos que construyes en Python puro, una red neuronal entrenada desde cero, y cómo funcionan los modelos de lenguaje y cómo usarlos bien.' } },
  java: { title: { en: 'Java', es: 'Java' }, icon: 'J', level: 'beginner',
    blurb: { en: 'From variables and objects to collections, streams, testing, JDBC and the JVM.', es: 'De variables y objetos a colecciones, streams, pruebas, JDBC y la JVM.' } },
  dsa: { title: { en: 'Data Structures & Algorithms', es: 'Estructuras de datos y algoritmos' }, icon: 'A', level: 'intermediate',
    blurb: { en: 'Arrays to graphs, sorting to dynamic programming, with complexity analysis throughout.', es: 'De arreglos a grafos, de ordenamiento a programación dinámica, con análisis de complejidad.' } },
  discrete: { title: { en: 'Discrete Math', es: 'Matemáticas discretas' }, icon: '∑', level: 'beginner',
    blurb: { en: 'Worked by hand on paper, step by step: logic and proofs, sets, relations and functions, induction and recursion, number theory and RSA, graph theory, counting and probability.', es: 'Resuelto a mano en papel, paso a paso: lógica y demostraciones, conjuntos, relaciones y funciones, inducción y recursión, teoría de números y RSA, teoría de grafos, conteo y probabilidad.' } },
  git: { title: { en: 'Git', es: 'Git' }, icon: 'G', level: 'beginner',
    blurb: { en: 'How Git really stores your work, and the branching workflow teams use every day.', es: 'Cómo Git guarda realmente tu trabajo y el flujo de ramas que los equipos usan a diario.' } },
  networks: { title: { en: 'Computer Networks', es: 'Redes de computadoras' }, icon: '⇄', level: 'intermediate',
    blurb: { en: 'From packets to the web: IP addresses and routing, TCP and UDP, DNS, HTTP and HTTPS, and what happens when you open a website, all simulated in runnable Python.', es: 'De los paquetes a la web: direcciones IP y enrutamiento, TCP y UDP, DNS, HTTP y HTTPS, y qué pasa cuando abres un sitio web, todo simulado en Python ejecutable.' } },
  javascript: { title: { en: 'JavaScript in Depth', es: 'JavaScript a fondo' }, icon: 'JS', level: 'beginner',
    blurb: { en: 'The language itself, run with Node: types and equality, arrays, objects and JSON, scope, closures, this and classes, and asynchronous code with the event loop, promises and async/await.', es: 'El lenguaje en sí, ejecutado con Node: tipos e igualdad, arreglos, objetos y JSON, alcance, closures, this y clases, y código asíncrono con el ciclo de eventos, las promesas y async/await.' } },
  'data-analysis': { title: { en: 'Data Analysis with Python', es: 'Análisis de datos con Python' }, icon: 'DA', level: 'beginner',
    blurb: { en: 'Load, clean and explore real datasets with plain Python: CSV and JSON, missing values and duplicates, statistics and group-by, text charts, correlation and a written conclusion.', es: 'Carga, limpia y explora conjuntos de datos reales con Python puro: CSV y JSON, valores faltantes y duplicados, estadística y agrupación, gráficas de texto, correlación y una conclusión escrita.' } },
  c: { title: { en: 'C Programming', es: 'Programación en C' }, icon: 'C', level: 'intermediate',
    blurb: { en: 'The language underneath everything, in strict C17: types and integer division, arrays and null-terminated strings, pointers and pointer arithmetic, malloc and free, structs, qsort and a linked list.', es: 'El lenguaje que está debajo de todo, en C17 estricto: tipos y división entera, arreglos y cadenas terminadas en nulo, punteros y aritmética de punteros, malloc y free, structs, qsort y una lista enlazada.' } },
  cpp: { title: { en: 'C++', es: 'C++' }, icon: 'C+', level: 'intermediate',
    blurb: { en: 'Modern C++ after C: std::string and references, classes and virtual functions, RAII, unique_ptr and shared_ptr, move semantics, and the standard library with vector, map, algorithms, lambdas and templates.', es: 'C++ moderno después de C: std::string y referencias, clases y funciones virtuales, RAII, unique_ptr y shared_ptr, semántica de movimiento, y la biblioteca estándar con vector, map, algoritmos, lambdas y plantillas.' } },
  backend: { title: { en: 'Backend & APIs', es: 'Backend y APIs' }, icon: 'API', level: 'intermediate',
    blurb: { en: 'Build the server side of an app in plain, runnable JavaScript: HTTP requests and responses, REST routes and validation, layers and SQL, password hashing and tokens, middleware, rate limits, caching, tests and deployment.', es: 'Construye el lado del servidor de una app en JavaScript puro y ejecutable: peticiones y respuestas HTTP, rutas REST y validación, capas y SQL, hash de contraseñas y tokens, middleware, límites de peticiones, caché, pruebas y despliegue.' } },
  'software-engineering': { title: { en: 'Software Engineering', es: 'Ingeniería de software' }, icon: 'SE', level: 'intermediate',
    blurb: { en: 'How teams build software that lasts, in runnable Python: unit tests, TDD and mocks, debugging, logging and error handling, clean code, SOLID and design patterns, user stories, code review, CI and estimating.', es: 'Cómo los equipos construyen software que perdura, en Python ejecutable: pruebas unitarias, TDD y mocks, depuración, registros y manejo de errores, código limpio, SOLID y patrones de diseño, historias de usuario, revisión de código, CI y estimación.' } },
  docker: { title: { en: 'Docker & Deployment', es: 'Docker y despliegue' }, icon: 'DK', level: 'intermediate',
    blurb: { en: 'Package an app in a container and put it on the internet: images and containers, Dockerfiles, layer caching and multi-stage builds, Compose with volumes, networks and healthchecks, then CI/CD, deployment strategies, config and monitoring.', es: 'Empaqueta una app en un contenedor y publícala en internet: imágenes y contenedores, Dockerfiles, caché de capas y builds multi-etapa, Compose con volúmenes, redes y healthchecks, y luego CI/CD, estrategias de despliegue, configuración y monitoreo.' } },
  'machine-learning': { title: { en: 'Machine Learning', es: 'Aprendizaje automático' }, icon: 'ML', level: 'intermediate',
    blurb: { en: 'After AI Fundamentals: the full workflow, regression, classification, clustering and model selection, with every algorithm written from scratch in plain Python and evaluated honestly.', es: 'Después de Fundamentos de IA: el flujo de trabajo completo, regresión, clasificación, agrupamiento y selección de modelos, con cada algoritmo escrito desde cero en Python puro y evaluado con honestidad.' } },
  'interview-prep': { title: { en: 'Coding Interview Prep', es: 'Preparación para entrevistas' }, icon: 'IQ', level: 'intermediate',
    blurb: { en: 'After Data Structures & Algorithms: a method for solving unseen problems out loud, the patterns interviews use (hashing, two pointers, windows, binary search, graphs, dynamic programming) and the communication that turns a solution into an offer, in runnable Python.', es: 'Después de Estructuras de datos y algoritmos: un método para resolver problemas nuevos en voz alta, los patrones que usan las entrevistas (hashing, dos punteros, ventanas, búsqueda binaria, grafos, programación dinámica) y la comunicación que convierte una solución en una oferta, en Python ejecutable.' } },
  os: { title: { en: 'Operating Systems', es: 'Sistemas operativos' }, icon: 'OS', level: 'intermediate',
    blurb: { en: 'After C and the command line: what the kernel really does, from system calls, processes and fork/exec to CPU schedulers, threads, locks, semaphores and deadlock, virtual memory, page replacement and file systems, all as runnable Python simulators.', es: 'Después de C y la línea de comandos: lo que realmente hace el kernel, desde las llamadas al sistema, los procesos y fork/exec hasta los planificadores de CPU, hilos, candados, semáforos e interbloqueo, memoria virtual, reemplazo de páginas y sistemas de archivos, todo con simuladores ejecutables en Python.' } },
  architecture: { title: { en: 'Computer Architecture', es: 'Arquitectura de computadoras' }, icon: '▣', level: 'intermediate',
    blurb: { en: 'After How Computers Work and C: how hardware executes instructions, from the instruction set and its encodings to the datapath, pipelines and hazards, caches and the TLB, branch prediction, multicore coherence and SIMD, all as runnable Python simulators.', es: 'Después de Cómo funcionan las computadoras y C: cómo ejecuta instrucciones el hardware, desde el conjunto de instrucciones y sus codificaciones hasta la ruta de datos, el pipeline y sus riesgos, las cachés y la TLB, la predicción de saltos, la coherencia multinúcleo y SIMD, todo con simuladores ejecutables en Python.' } },
  'linear-algebra': { title: { en: 'Linear Algebra for CS', es: 'Álgebra lineal para computación' }, icon: 'Ax', level: 'intermediate',
    blurb: { en: 'After Python and Discrete Math: vectors, matrices and transformations seen geometrically and coded from scratch in Python, from dot products and determinants to Gaussian elimination, least squares, eigenvectors, PageRank and PCA.', es: 'Después de Python y Matemáticas discretas: vectores, matrices y transformaciones vistos geométricamente y programados desde cero en Python, desde productos punto y determinantes hasta eliminación gaussiana, mínimos cuadrados, vectores propios, PageRank y PCA.' } },
  statistics: { title: { en: 'Statistics for CS', es: 'Estadística para computación' }, icon: 'σ', level: 'intermediate',
    blurb: { en: 'After Discrete Math and Data Analysis: probability, distributions, estimation and hypothesis testing for programmers, with seeded simulations and exact formulas in Python applied to A/B tests, benchmarks, hashing and ML evaluation.', es: 'Después de Matemáticas discretas y Análisis de datos: probabilidad, distribuciones, estimación y pruebas de hipótesis para programadores, con simulaciones con semilla y fórmulas exactas en Python aplicadas a pruebas A/B, benchmarks, hashing y evaluación de modelos.' } },
  compilers: { title: { en: 'Compilers & Interpreters', es: 'Compiladores e intérpretes' }, icon: '⟨⟩', level: 'advanced',
    blurb: { en: 'Build a small language, Mini, step by step in plain Python: a lexer, a recursive-descent and Pratt parser, a tree-walking interpreter with closures and type checking, then bytecode, a virtual machine, optimisation and garbage collection.', es: 'Construye paso a paso un lenguaje pequeño, Mini, en Python puro: un analizador léxico, un analizador sintáctico de descenso recursivo y de Pratt, un intérprete que recorre el árbol con closures y verificación de tipos, y después bytecode, una máquina virtual, optimización y recolección de basura.' } },
  'distributed-systems': { title: { en: 'Distributed Systems', es: 'Sistemas distribuidos' }, icon: '⋮⋮', level: 'advanced',
    blurb: { en: 'Many machines acting as one, simulated deterministically in plain Python: partial failure, retries and idempotency, Lamport and vector clocks, replication and quorums, CAP and CRDTs, Raft consensus, two-phase commit, consistent hashing, load balancing and message queues.', es: 'Muchas máquinas actuando como una, simuladas de forma determinista en Python puro: fallos parciales, reintentos e idempotencia, relojes de Lamport y vectoriales, replicación y quórums, CAP y CRDT, consenso con Raft, commit en dos fases, hashing consistente, balanceo de carga y colas de mensajes.' } },
  theory: { title: { en: 'Theory of Computation', es: 'Teoría de la computación' }, icon: 'λ', level: 'advanced',
    blurb: { en: 'What computers can and cannot do, with every idea as a runnable Python simulator: finite automata and regular expressions, the pumping lemma, grammars, pushdown automata and CYK, Turing machines, the halting problem and reductions, then P, NP, NP-completeness and coping with hardness.', es: 'Lo que las computadoras pueden y no pueden hacer, con cada idea como un simulador ejecutable en Python: autómatas finitos y expresiones regulares, el lema de bombeo, gramáticas, autómatas de pila y CYK, máquinas de Turing, el problema de la parada y las reducciones, y luego P, NP, la NP-completitud y cómo lidiar con la dificultad.' } },
  calculus: { title: { en: 'Calculus for CS', es: 'Cálculo para computación' }, icon: '∫', level: 'beginner',
    blurb: { en: 'Intuition first, then rules, all checked in plain Python: limits and growth rates behind Big-O, derivatives and the chain rule behind backpropagation, Newton\'s method, gradient descent and game physics, then integrals, numerical integration, probability densities and series.', es: 'Primero la intuición y luego las reglas, todo comprobado en Python puro: límites y tasas de crecimiento detrás de la O grande, derivadas y la regla de la cadena detrás de la retropropagación, el método de Newton, el descenso de gradiente y la física de juegos, y luego integrales, integración numérica, densidades de probabilidad y series.' } },
  'digital-logic': { title: { en: 'Digital Logic Design', es: 'Diseño de lógica digital' }, icon: '⊕', level: 'beginner',
    blurb: { en: 'After How Computers Work and Discrete Math: Boolean algebra, Karnaugh maps and NAND-only circuits, multiplexers, adders and ALUs with their critical paths, latches, flip-flops, registers and counters, and finite state machines, all built and verified in a gate-level Python simulator, with Verilog shown along the way.', es: 'Después de Cómo funcionan las computadoras y Matemáticas discretas: álgebra booleana, mapas de Karnaugh y circuitos solo con NAND, multiplexores, sumadores y ALU con sus rutas críticas, latches, flip-flops, registros y contadores, y máquinas de estados finitos, todo construido y verificado en un simulador de compuertas en Python, con Verilog a lo largo del camino.' } },
  'oop-design': { title: { en: 'Object-Oriented Design', es: 'Diseño orientado a objetos' }, icon: '◇', level: 'intermediate',
    blurb: { en: 'After the Java course: design programs that stay easy to change. Model requirements with CRC cards, UML and value objects, apply composition, Liskov, interface segregation, dependency injection and tell-don\'t-ask, use builder, decorator, command, state and other patterns where they pay off, and design a parking lot, a ticketing system and clean APIs, all in runnable Java 17.', es: 'Después del curso de Java: diseña programas que sigan siendo fáciles de cambiar. Modela requisitos con tarjetas CRC, UML y objetos valor, aplica composición, Liskov, segregación de interfaces, inyección de dependencias y "di, no preguntes", usa builder, decorator, command, state y otros patrones donde valen la pena, y diseña un estacionamiento, un sistema de boletos y APIs limpias, todo en Java 17 ejecutable.' } },
  'programming-languages': { title: { en: 'Programming Languages', es: 'Lenguajes de programación' }, icon: 'ƒ', level: 'intermediate',
    blurb: { en: 'After Python and JavaScript: compare how languages think. Paradigms and evaluation strategies with a tiny Lisp, functional programming with folds, tail calls and pattern matching, type systems with a working type inferencer, generics, variance and null safety, then memory models with a borrow checker, scope, concurrency models and a mini-Prolog, all modelled in runnable Python.', es: 'Después de Python y JavaScript: compara cómo piensan los lenguajes. Paradigmas y estrategias de evaluación con un Lisp diminuto, programación funcional con folds, llamadas de cola y coincidencia de patrones, sistemas de tipos con un inferidor de tipos que funciona, genéricos, varianza y seguridad ante nulos, y luego modelos de memoria con un verificador de préstamos, alcance, modelos de concurrencia y un mini-Prolog, todo modelado en Python ejecutable.' } },
  'systems-programming': { title: { en: 'Systems Programming', es: 'Programación de sistemas' }, icon: 'sys', level: 'intermediate',
    blurb: { en: 'After C Programming and Operating Systems: the hands-on C side of Unix. The compilation pipeline, linkage, Makefiles, gdb and sanitizers, the process address space, your own arena and pool allocators, padding, bits and endianness, file descriptors, buffering, errno and mmap, then fork, exec, pipes, signals, pthreads and sockets, with real POSIX code and deterministic runnable C17 models.', es: 'Después de Programación en C y Sistemas operativos: el lado práctico de Unix en C. La cadena de compilación, el enlace, los Makefiles, gdb y los sanitizers, el espacio de direcciones del proceso, tus propios asignadores de arena y de pool, el relleno, los bits y el orden de bytes, los descriptores de archivo, el búfer, errno y mmap, y luego fork, exec, tuberías, señales, pthreads y sockets, con código POSIX real y modelos deterministas ejecutables en C17.' } },
  hci: { title: { en: 'Human-Computer Interaction', es: 'Interacción humano-computadora' }, icon: '☝', level: 'beginner',
    blurb: { en: 'After Web Basics: design software people can actually use, and prove it. Mental models, signifiers, Nielsen\'s heuristics, Hick\'s and Fitts\'s laws, visual hierarchy, readable type, WCAG contrast, forms and interface states, accessibility with semantic HTML, keyboard focus and ARIA, then user research, card sorting, prototyping, usability testing and dark patterns, every idea a live before-and-after web page.', es: 'Después de Fundamentos de la web: diseña software que la gente realmente pueda usar, y demuéstralo. Modelos mentales, significantes, las heurísticas de Nielsen, las leyes de Hick y de Fitts, jerarquía visual, tipografía legible, contraste WCAG, formularios y estados de la interfaz, accesibilidad con HTML semántico, foco del teclado y ARIA, y luego investigación de usuarios, clasificación de tarjetas, prototipos, pruebas de usabilidad y patrones oscuros, cada idea como una página web en vivo de antes y después.' } },
  ethics: { title: { en: 'Ethics & Society in Computing', es: 'Ética y sociedad en la computación' }, icon: '⚖', level: 'beginner',
    blurb: { en: 'After Intro to Programming with Python: the questions every engineer faces, made concrete in runnable Python. Real cases from Therac-25 and the 737 MAX to COMPAS and Cambridge Analytica, ethical frameworks and professional codes, privacy with k-anonymity and differential privacy, fairness audits whose metrics conflict, explanations and accountability, safety-critical code, responsible disclosure, open-source licences, carbon, accessibility and speaking up.', es: 'Después de Introducción a la programación con Python: las preguntas que enfrenta todo ingeniero, vueltas concretas en Python ejecutable. Casos reales del Therac-25 y el 737 MAX a COMPAS y Cambridge Analytica, marcos éticos y códigos profesionales, privacidad con k-anonimato y privacidad diferencial, auditorías de equidad cuyas métricas chocan, explicaciones y rendición de cuentas, código crítico para la seguridad, divulgación responsable, licencias de código abierto, carbono, accesibilidad y alzar la voz.' } },
  'numerical-computing': { title: { en: 'Numerical Computing', es: 'Cómputo numérico' }, icon: '≈', level: 'intermediate',
    blurb: { en: 'After Calculus and Linear Algebra for CS: how computers really do math with real numbers, in plain Python. IEEE 754 floats, rounding, cancellation and Kahan summation, bisection, Newton and secant with measured convergence orders, interpolation and splines, pivoted LU, condition numbers, iterative solvers and QR, then quadrature, Monte Carlo, Runge-Kutta and stiff ODEs.', es: 'Después de Cálculo y Álgebra lineal para computación: cómo hacen realmente matemáticas las computadoras con números reales, en Python puro. Flotantes IEEE 754, redondeo, cancelación y suma de Kahan, bisección, Newton y secante con órdenes de convergencia medidos, interpolación y splines, LU con pivoteo, números de condición, métodos iterativos y QR, y luego cuadratura, Monte Carlo, Runge-Kutta y EDO rígidas.' } },
  'cloud-computing': { title: { en: 'Cloud Computing', es: 'Computación en la nube' }, icon: '☁', level: 'intermediate',
    blurb: { en: 'After Docker & Deployment, Backend & APIs and Computer Networks: how to run software on AWS, Google Cloud and Azure without tying yourself to one, in plain Python models. Service models and shared responsibility, regions and zones, IAM policy evaluation, VMs, object storage, VPC subnet planning, security groups, load balancers, autoscaling, serverless, managed databases, queues, Kubernetes, Terraform-style plans, observability, disaster recovery with RTO and RPO, and cost optimisation.', es: 'Después de Docker y despliegue, Backend y APIs y Redes de computadoras: cómo ejecutar software en AWS, Google Cloud y Azure sin atarte a uno, con modelos en Python puro. Modelos de servicio y responsabilidad compartida, regiones y zonas, evaluación de políticas IAM, VM, almacenamiento de objetos, planeación de subredes de VPC, grupos de seguridad, balanceadores, autoescalado, serverless, bases de datos administradas, colas, Kubernetes, planes al estilo Terraform, observabilidad, recuperación ante desastres con RTO y RPO, y optimización de costos.' } },
  'computer-graphics': { title: { en: 'Computer Graphics', es: 'Gráficos por computadora' }, icon: '△', level: 'intermediate',
    blurb: { en: 'After JavaScript and Linear Algebra for CS: how images are really drawn, written by hand in live canvas pages. Framebuffers and colour, Bresenham lines, triangle filling with edge functions, anti-aliasing and convolution, 2D and 3D transforms, cameras and perspective, clipping and scene graphs, a software rasteriser with a z-buffer, Phong shading and perspective-correct textures, the GPU pipeline and GLSL shaders, then ray tracing with shadows and reflections, Bézier curves, animation and procedural noise and fractals.', es: 'Después de JavaScript y Álgebra lineal para computación: cómo se dibujan de verdad las imágenes, escrito a mano en páginas con canvas en vivo. Framebuffers y color, líneas de Bresenham, relleno de triángulos con funciones de arista, antialiasing y convolución, transformaciones 2D y 3D, cámaras y perspectiva, recorte y grafos de escena, un rasterizador por software con z-buffer, sombreado de Phong y texturas con corrección de perspectiva, el pipeline de la GPU y los shaders en GLSL, y luego trazado de rayos con sombras y reflejos, curvas de Bézier, animación, ruido procedimental y fractales.' } },
  'mobile-dev': { title: { en: 'Mobile App Development', es: 'Desarrollo de apps móviles' }, icon: '▯', level: 'intermediate',
    blurb: { en: 'After JavaScript in Depth, Backend & APIs and Human-Computer Interaction: how phone apps really work, platform-neutral and shown in live phone-sized mock apps. Native (SwiftUI, Jetpack Compose) versus cross-platform (React Native, Flutter) versus web, the app lifecycle, declarative UI, dp layouts, safe areas and gestures, components, navigation stacks, tabs and deep links, shared state and virtualised lists, accessible forms, API states and retries, offline-first caching, local storage, sync conflicts, tokens and biometrics, then permissions, push notifications, performance budgets, testing and publishing with staged rollouts.', es: 'Después de JavaScript a fondo, Backend y APIs e Interacción humano-computadora: cómo funcionan de verdad las apps de teléfono, sin atarse a una plataforma y con apps de prueba en vivo del tamaño de un teléfono. Nativo (SwiftUI, Jetpack Compose) frente a multiplataforma (React Native, Flutter) frente a web, el ciclo de vida de la app, UI declarativa, diseños en dp, áreas seguras y gestos, componentes, pilas de navegación, pestañas y enlaces profundos, estado compartido y listas virtualizadas, formularios accesibles, estados de API y reintentos, caché offline-first, almacenamiento local, conflictos de sincronización, tokens y biometría, y luego permisos, notificaciones push, presupuestos de rendimiento, pruebas y publicación con lanzamientos graduales.' } },
  'game-dev': { title: { en: 'Game Development', es: 'Desarrollo de videojuegos' }, icon: '🎮', level: 'intermediate',
    blurb: { en: 'After JavaScript in Depth: make complete 2D games from scratch on an HTML canvas, no engine needed. State, update and draw, a requestAnimationFrame loop with a fixed timestep, keyboard and mouse input, pixel-art sprites and animation, game states, vectors, a platformer controller with coyote time and jump buffering, box and circle collisions, tile maps and cameras, entities and components, seeded spawning and difficulty curves, score, lives and saves, particles, screen shake and synthesised sound, enemy state machines, menus and HUDs, balancing with simulated players, and publishing on itch.io or GitHub Pages. Every example is a playable original game piece.', es: 'Después de JavaScript a fondo: crea juegos 2D completos desde cero sobre un canvas de HTML, sin motor. Estado, actualización y dibujo, un ciclo con requestAnimationFrame y paso de tiempo fijo, entrada de teclado y mouse, sprites de pixel art y animación, estados del juego, vectores, un controlador de plataformas con tiempo coyote y búfer de salto, colisiones entre cajas y círculos, mapas de tiles y cámaras, entidades y componentes, aparición con semilla y curvas de dificultad, puntaje, vidas y guardado, partículas, sacudida de pantalla y sonido sintetizado, máquinas de estados para enemigos, menús y HUD, balance con jugadores simulados y publicación en itch.io o GitHub Pages. Cada ejemplo es una pieza de juego original y jugable.' } },
  'embedded-systems': { title: { en: 'Embedded Systems', es: 'Sistemas embebidos' }, icon: 'μC', level: 'intermediate',
    blurb: { en: 'After C Programming, Digital Logic Design and Computer Architecture: program the small computers inside devices in bare-metal C17. Microcontrollers, memory maps and volatile registers, bit fields, GPIO and pull-ups, linker scripts and startup code, timers and prescalers, interrupts, priorities and critical sections, debouncing, PWM and the ADC, then UART ring buffers, I2C and SPI traced bit by bit, framed protocols with CRC-8 and layered drivers, and finally schedulers and RTOS ideas, rate-monotonic timing analysis, sleep modes and battery life, watchdogs and host-side tests, all on simulated hardware with real Arduino, AVR and STM32 code alongside.', es: 'Después de Programación en C, Diseño de lógica digital y Arquitectura de computadoras: programa las computadoras pequeñas que viven dentro de los dispositivos en C17 bare metal. Microcontroladores, mapas de memoria y registros volatile, campos de bits, GPIO y pull-ups, scripts del enlazador y código de arranque, temporizadores y preescaladores, interrupciones, prioridades y secciones críticas, eliminación de rebote, PWM y el ADC, luego búferes circulares de UART, I2C y SPI trazados bit a bit, protocolos con tramas y CRC-8 y controladores en capas, y por último planificadores e ideas de RTOS, análisis de tiempos monotónico por tasa, modos de bajo consumo y duración de la batería, watchdogs y pruebas en la computadora, todo sobre hardware simulado con código real de Arduino, AVR y STM32 al lado.' } },
  assembly: { title: { en: 'x86-64 Assembly', es: 'Ensamblador x86-64' }, icon: '⚙', level: 'intermediate',
    blurb: { en: 'Registers, memory, calls and the stack: what your high-level code turns into.', es: 'Registros, memoria, llamadas y la pila: en qué se convierte tu código de alto nivel.' } }
};
const ORDER = ['python', 'cli', 'web', 'sql', 'how-computers-work', 'cybersecurity', 'ai', 'java', 'discrete', 'git', 'dsa', 'networks', 'javascript', 'data-analysis', 'c', 'cpp', 'backend', 'software-engineering', 'docker', 'machine-learning', 'interview-prep', 'os', 'architecture', 'linear-algebra', 'statistics', 'compilers', 'distributed-systems', 'theory', 'calculus', 'digital-logic', 'oop-design', 'programming-languages', 'systems-programming', 'hci', 'ethics', 'numerical-computing', 'cloud-computing', 'computer-graphics', 'mobile-dev', 'game-dev', 'embedded-systems', 'assembly'];
// Courses not written yet, beginner-friendly first. Shown as cards on the Courses page.
const P = (id, icon, level, en, es, blurbEn, blurbEs) => ({ id, icon, level, title: { en, es }, blurb: { en: blurbEn, es: blurbEs } });
const PLANNED = [
  // The rest of a typical computer science degree: remaining core courses, the math, and common electives.
  P('algorithms', 'O(n)', 'advanced', 'Algorithm Design & Analysis', 'Diseño y análisis de algoritmos', 'The upper-level algorithms course: proving correctness, divide and conquer, network flow, NP-completeness and approximation.', 'El curso avanzado de algoritmos: demostrar que son correctos, divide y vencerás, flujo en redes, NP-completitud y aproximación.'),
  P('parallel-programming', '⇉', 'advanced', 'Parallel & Concurrent Programming', 'Programación paralela y concurrente', 'Use every core safely: threads, locks, race conditions, deadlock, parallel patterns and measuring speedup.', 'Usa todos los núcleos con seguridad: hilos, candados, condiciones de carrera, interbloqueos, patrones paralelos y medición de la aceleración.'),
  P('database-systems', '⛁', 'advanced', 'Database Systems', 'Sistemas de bases de datos', 'What happens inside a database: storage, indexes, query planning, transactions, locking and recovery.', 'Lo que pasa dentro de una base de datos: almacenamiento, índices, planes de consulta, transacciones, bloqueos y recuperación.'),
  P('cryptography', '🔑', 'advanced', 'Cryptography', 'Criptografía', 'The math that keeps secrets: symmetric and public-key encryption, hashes, signatures and how protocols use them.', 'Las matemáticas que guardan secretos: cifrado simétrico y de clave pública, hashes, firmas y cómo los usan los protocolos.'),
  P('deep-learning', 'DL', 'advanced', 'Deep Learning', 'Aprendizaje profundo', 'Neural networks in depth: backpropagation, convolutional networks, sequence models, transformers and training them well.', 'Redes neuronales a fondo: retropropagación, redes convolucionales, modelos de secuencias, transformers y cómo entrenarlos bien.'),
  P('nlp', 'Aa', 'advanced', 'Natural Language Processing', 'Procesamiento de lenguaje natural', 'Teach computers to work with text: tokens, embeddings, language models, translation and question answering.', 'Enseña a las computadoras a trabajar con texto: tokens, embeddings, modelos de lenguaje, traducción y respuesta a preguntas.'),
  P('computer-vision', '◉', 'advanced', 'Computer Vision', 'Visión por computadora', 'Teach computers to see: image filters, features, object detection, segmentation and modern vision models.', 'Enseña a las computadoras a ver: filtros de imagen, características, detección de objetos, segmentación y modelos de visión modernos.'),
  P('game-design', 'GD', 'beginner', 'Game Design Fundamentals', 'Fundamentos de diseño de videojuegos', 'What makes a game fun: core loops, mechanics and rules, level design, difficulty curves, playtesting and balancing, with paper prototypes before any code.', 'Qué hace divertido a un juego: ciclos principales, mecánicas y reglas, diseño de niveles, curvas de dificultad, pruebas con jugadores y balance, con prototipos en papel antes de escribir código.'),
  P('game-math', 'V→', 'intermediate', 'Math and Physics for Games', 'Matemáticas y física para videojuegos', 'Vectors for movement, trigonometry for aiming and rotation, collision detection, simple physics with gravity and bounce, and easing for smooth animation.', 'Vectores para el movimiento, trigonometría para apuntar y rotar, detección de colisiones, física sencilla con gravedad y rebotes, y suavizado para animaciones fluidas.'),
  P('game-engines', 'Gd', 'intermediate', 'Building Games with Godot', 'Crear videojuegos con Godot', 'Make 2D games in Godot, a free open-source engine: scenes and nodes, GDScript, signals, animation, tilemaps, sound and exporting a game others can play.', 'Crea juegos 2D en Godot, un motor libre y gratuito: escenas y nodos, GDScript, señales, animación, mapas de mosaicos, sonido y exportar un juego que otros puedan jugar.'),
  P('game-ai', 'NPC', 'intermediate', 'AI for Games', 'IA para videojuegos', 'Make enemies and worlds feel alive: state machines, pathfinding with A*, steering behaviors, behavior trees and procedural level generation.', 'Haz que enemigos y mundos se sientan vivos: máquinas de estados, búsqueda de caminos con A*, comportamientos de dirección, árboles de comportamiento y generación procedural de niveles.'),
  P('multiplayer-games', 'MP', 'advanced', 'Multiplayer Game Networking', 'Redes para juegos multijugador', 'How online games stay in sync: client-server architecture, latency and lag compensation, client prediction, authoritative servers, cheating and matchmaking.', 'Cómo se mantienen sincronizados los juegos en línea: arquitectura cliente-servidor, latencia y compensación del lag, predicción en el cliente, servidores autoritativos, trampas y emparejamiento.'),
  P('capstone', '🎓', 'advanced', 'Senior Capstone Project', 'Proyecto final de carrera', 'Plan, build and present one substantial project the way a team would: scope, milestones, reviews and a final demo.', 'Planea, construye y presenta un proyecto grande como lo haría un equipo: alcance, hitos, revisiones y una demostración final.')
];

// The recommended order for someone starting from zero. Each step is a course id
// (a live track or a planned course) and the reason it comes at that point.
const S = (id, en, es) => ({ id, why: { en, es } });
const PATH = [
  S('python', 'Your first programming language: learn to think in small, clear steps.', 'Tu primer lenguaje de programación: aprende a pensar en pasos pequeños y claros.'),
  S('cli', 'The terminal every other course uses: files, folders, commands and scripts.', 'La terminal que usan todos los demás cursos: archivos, carpetas, comandos y scripts.'),
  S('git', 'Save every version of your work and share it, like every software team does.', 'Guarda cada versión de tu trabajo y compártela, como hace todo equipo de software.'),
  S('web', 'Turn code into something people can open: pages with HTML, CSS and JavaScript.', 'Convierte código en algo que la gente puede abrir: páginas con HTML, CSS y JavaScript.'),
  S('sql', 'Almost every app stores data. Learn to save it and ask it questions.', 'Casi toda app guarda datos. Aprende a guardarlos y a hacerles preguntas.'),
  S('how-computers-work', 'What is really going on underneath: bits, memory and the CPU.', 'Lo que pasa realmente por debajo: bits, memoria y la CPU.'),
  S('cybersecurity', 'Keep yourself and the things you build safe.', 'Mantén seguros a ti y a lo que construyes.'),
  S('ai', 'Understand the AI tools you use every day, and build a tiny model yourself.', 'Entiende las herramientas de IA que usas cada día y construye tú mismo un modelo pequeño.'),
  S('discrete', 'The math of computer science, on paper: logic, proofs, counting and graphs, ready for algorithms.', 'Las matemáticas de la computación, en papel: lógica, demostraciones, conteo y grafos, listas para algoritmos.')
];
// After the beginner path: the courses that build on it, in order.
const NEXT = ['java', 'dsa', 'networks', 'javascript', 'data-analysis', 'c', 'cpp', 'backend', 'software-engineering', 'docker', 'machine-learning', 'interview-prep', 'os', 'assembly', 'architecture', 'linear-algebra', 'statistics', 'compilers', 'distributed-systems', 'theory', 'calculus', 'digital-logic', 'oop-design', 'programming-languages', 'systems-programming', 'hci', 'ethics', 'numerical-computing', 'cloud-computing', 'computer-graphics', 'mobile-dev', 'game-dev', 'embedded-systems', 'algorithms', 'database-systems', 'parallel-programming', 'cryptography', 'deep-learning', 'nlp', 'computer-vision', 'capstone', 'game-design', 'game-math', 'game-engines', 'game-ai', 'multiplayer-games'];
// Subject areas for the course catalog on the home page. Every course (live or planned) belongs to exactly one,
// so a new course only needs a line here to show up in the right place.
const CATEGORIES = [
  { id: 'languages', icon: '{ }', title: { en: 'Programming languages', es: 'Lenguajes de programación' }, courses: ['python', 'java', 'javascript', 'c', 'cpp', 'programming-languages'] },
  { id: 'tools', icon: '$_', title: { en: 'Software engineering & tools', es: 'Ingeniería de software y herramientas' }, courses: ['cli', 'git', 'software-engineering', 'oop-design', 'docker', 'cloud-computing', 'ethics', 'capstone'] },
  { id: 'web-data', icon: '</>', title: { en: 'Web & data', es: 'Web y datos' }, courses: ['web', 'sql', 'backend', 'data-analysis', 'database-systems'] },
  { id: 'apps', icon: '▯', title: { en: 'Apps, graphics & interfaces', es: 'Apps, gráficos e interfaces' }, courses: ['hci', 'mobile-dev', 'computer-graphics'] },
  { id: 'games', icon: '▶', title: { en: 'Game development', es: 'Desarrollo de videojuegos' }, courses: ['game-design', 'game-dev', 'game-math', 'game-engines', 'game-ai', 'multiplayer-games'] },
  { id: 'algorithms-math', icon: '∑', title: { en: 'Algorithms & math', es: 'Algoritmos y matemáticas' }, courses: ['dsa', 'discrete', 'calculus', 'interview-prep', 'linear-algebra', 'statistics', 'numerical-computing', 'algorithms', 'theory'] },
  { id: 'systems', icon: '01', title: { en: 'Computer systems', es: 'Sistemas de cómputo' }, courses: ['how-computers-work', 'networks', 'digital-logic', 'os', 'architecture', 'assembly', 'systems-programming', 'embedded-systems', 'parallel-programming', 'compilers', 'distributed-systems'] },
  { id: 'security-ai', icon: '🛡', title: { en: 'Security & AI', es: 'Seguridad e IA' }, courses: ['cybersecurity', 'ai', 'machine-learning', 'cryptography', 'deep-learning', 'nlp', 'computer-vision'] }
];
const known = new Set([...ORDER, ...PLANNED.map((p) => p.id)]);
{
  const placed = CATEGORIES.flatMap((c) => c.courses);
  for (const id of known) if (placed.filter((x) => x === id).length !== 1) throw new Error(`course ${id} must be in exactly one category (CATEGORIES in build-atlas-data.js)`);
  for (const id of placed) if (!known.has(id)) throw new Error(`category lists unknown course ${id}`);
}
for (const id of [...PATH.map((s) => s.id), ...NEXT]) if (!known.has(id)) throw new Error(`path step ${id} is not a course`);

// A track is "available" (fully written, shown with lessons) when it is listed in publishedTracks.
const tracks = ORDER.map((id) => ({ id, ...TRACK_META[id], status: PUBLISHED_TRACKS.includes(id) ? 'available' : 'soon', units: cur.tracks[id].map((u) => ({ id: u.id, title: u.title, modules: u.modules })) }));
const modules = {};
for (const t of tracks) for (const u of t.units) for (const id of u.modules) {
  const m = byId[id];
  modules[id] = { track: t.id, title: { en: m.title, es: m.es.title }, description: { en: m.description, es: m.es.description },
    difficulty: m.difficulty, topics: m.topics, minutes: cur.modules[id]?.minutes || null };
}
// Full lesson content for every module of an available track.
const full = {};
for (const id of tracks.filter((t) => t.status === 'available').flatMap((t) => t.units.flatMap((u) => u.modules))) {
  const c = cur.modules[id], e = ex[id];
  const strip = (x) => ({ code: x.code, output: x.output });
  full[id] = {
    prerequisites: c.prerequisites, whyItMatters: c.whyItMatters, objectives: c.objectives, skillsNeeded: c.skillsNeeded,
    keyTakeaways: c.keyTakeaways, pitfalls: c.pitfalls, practice: c.practice, selfCheck: c.selfCheck,
    definitions: c.definitions, resources: c.resources, quiz: c.quiz,
    examples: { main: strip(e.main), sets: e.sets.map((s) => ({ topic: s.topic, title: s.title, description: s.description, explanation: s.explanation, ...strip(s) })) }
  };
}
// Written answers to each module's "Check yourself" questions, in the same order as selfCheck.
const selfAnswers = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/self-check-answers.json'), 'utf8'));
for (const [id, list] of Object.entries(selfAnswers)) {
  if (id.startsWith('_')) continue;
  if (!cur.modules[id]) throw new Error(`self-check-answers.json: unknown module ${id}`);
  const qs = cur.modules[id].selfCheck;
  if (list.length !== qs.en.length || list.length !== qs.es.length) throw new Error(`self-check-answers.json: ${id} has ${list.length} answers for ${qs.en.length} questions`);
  list.forEach((a, i) => { if (!a.en?.trim() || !a.es?.trim()) throw new Error(`self-check-answers.json: ${id}[${i}] needs en and es`); });
  if (full[id]) full[id].selfCheckAnswers = list;
}
// Every beginner-path course must have answers for all its modules.
for (const st of PATH) for (const u of cur.tracks[st.id] || []) for (const id of u.modules) if (full[id] && !full[id].selfCheckAnswers) throw new Error(`self-check-answers.json: missing answers for ${id}`);
const videos = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/course-videos.json'), 'utf8'));
// Auto-graded challenges (verified by scripts/verify_challenges.js) ride along with their module's lessons.
const challenges = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/challenges.json'), 'utf8'));
for (const [id, list] of Object.entries(challenges)) if (full[id]) full[id].challenges = list;
const harness = fs.readFileSync(path.join(ROOT, 'scripts/lib/challenge_harness.py'), 'utf8');
const webChecks = fs.readFileSync(path.join(ROOT, 'scripts/lib/web_checks.js'), 'utf8');
// Java challenge tests and the loop guard, shared with scripts/verify_challenges.js.
const javaTools = fs.readFileSync(path.join(ROOT, 'scripts/lib/java_tools.js'), 'utf8');
// Guided projects: the small index (titles, course, step count) rides in atlas-data.json; the steps load on demand
// from data/projects.json, cache-busted by its hash.
const projectsFile = fs.readFileSync(path.join(ROOT, 'data/projects.json'), 'utf8');
const projectsSrc = JSON.parse(projectsFile).projects || [];
for (const pr of projectsSrc) if (!TRACK_META[pr.track]) throw new Error(`project ${pr.id}: unknown course ${pr.track}`);
const projects = projectsSrc.map((pr) => ({ id: pr.id, track: pr.track, icon: pr.icon, level: pr.level, minutes: pr.minutes, title: pr.title, blurb: pr.blurb, steps: pr.steps.length, lang: pr.steps[0].lang || 'python' }));
const projectsVersion = require('crypto').createHash('sha1').update(projectsFile).digest('hex').slice(0, 10);
// Courses being written carry their final outline so their page can show the syllabus.
const outlines = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/course-outlines.json'), 'utf8'));
for (const p of PLANNED) if (outlines[p.id]) p.outline = outlines[p.id];
// The site loads a small index first (data/atlas-data.json) and each course's full lessons
// on demand (data/lessons/<track>.json), so the first page needs a fraction of the data.
const crypto = require('crypto');
const lessonFiles = {};
for (const t of tracks.filter((x) => x.status === 'available')) {
  const part = {};
  for (const id of t.units.flatMap((u) => u.modules)) {
    part[id] = full[id];
    // Each module also gets its own small file, so a module page downloads only that module.
    const one = JSON.stringify(full[id]);
    lessonFiles['m-' + id] = one;
    modules[id].lessons = crypto.createHash('sha1').update(one).digest('hex').slice(0, 10);
    modules[id].counts = { examples: full[id].examples.sets.length + 1, terms: (full[id].definitions || []).length, quiz: (full[id].quiz || []).length, challenges: (full[id].challenges || []).length };
  }
  const json = JSON.stringify(part);
  lessonFiles[t.id] = json;
  t.lessons = crypto.createHash('sha1').update(json).digest('hex').slice(0, 10);   // cache-busting version
}
// The command-line simulator is a separate file loaded on demand; its hash busts caches when it changes.
const shellVersion = require('crypto').createHash('sha1').update(fs.readFileSync(path.join(ROOT, 'js/mini-shell.js'))).digest('hex').slice(0, 10);
// A compact search list (term names and challenge titles of live courses) so search works without downloading every lesson.
const search = { terms: [], challenges: [] };
for (const t of tracks.filter((x) => x.status === 'available')) for (const id of t.units.flatMap((u) => u.modules)) {
  (full[id].definitions || []).forEach((d) => search.terms.push([id, d.term.en, d.term.es]));
  (full[id].challenges || []).forEach((c, i) => search.challenges.push([id, i, c.title.en, c.title.es]));
}
const searchJson = JSON.stringify(search);
// The glossary needs only the terms, not whole lessons: one small file with every live module's definitions.
const glossary = {};
for (const t of tracks.filter((x) => x.status === 'available')) for (const id of t.units.flatMap((u) => u.modules)) glossary[id] = full[id].definitions || [];
const glossaryJson = JSON.stringify(glossary);
const glossaryVersion = crypto.createHash('sha1').update(glossaryJson).digest('hex').slice(0, 10);
const searchVersion = crypto.createHash('sha1').update(searchJson).digest('hex').slice(0, 10);
const out = { tracks, planned: PLANNED, path: PATH, next: NEXT, categories: CATEGORIES, modules, videos, harness, webChecks, javaTools, projects, projectsVersion, shellVersion, searchVersion, glossaryVersion };
const file = path.join(ROOT, 'data/atlas-data.json');
const lessonDir = path.join(ROOT, 'data/lessons');
const json = JSON.stringify(out);
const expected = { [file]: json, [path.join(ROOT, 'data/search.json')]: searchJson, [path.join(ROOT, 'data/glossary.json')]: glossaryJson, ...Object.fromEntries(Object.entries(lessonFiles).map(([id, body]) => [path.join(lessonDir, id + '.json'), body])) };
if (process.argv.includes('--check')) {
  // CI guard: the committed data files must match their sources.
  const stale = Object.entries(expected).filter(([f, body]) => !fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== body).map(([f]) => path.relative(ROOT, f));
  const extra = fs.existsSync(lessonDir) ? fs.readdirSync(lessonDir).map((f) => path.join(lessonDir, f)).filter((f) => !(f in expected)).map((f) => path.relative(ROOT, f)) : [];
  if (stale.length || extra.length) { console.error('Course data is out of date (' + [...stale, ...extra].join(', ') + '). Run: npm run build:data'); process.exit(1); }
  console.log('data/atlas-data.json and data/lessons/ are up to date');
  process.exit(0);
}
fs.mkdirSync(lessonDir, { recursive: true });
for (const f of fs.readdirSync(lessonDir)) if (!(path.join(lessonDir, f) in expected)) fs.unlinkSync(path.join(lessonDir, f));
for (const [f, body] of Object.entries(expected)) fs.writeFileSync(f, body);
console.log('wrote data/atlas-data.json:', Math.round(json.length / 1024), 'KB index;', Object.keys(lessonFiles).length, 'lesson files (courses and single modules),',
  Math.round(Object.values(lessonFiles).reduce((n, b) => n + b.length, 0) / 1024), 'KB;', Object.keys(modules).length, 'modules,', Object.keys(full).length, 'with full lessons');
