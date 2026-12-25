const fs = require('fs');
const path = require('path');

const ROOT = process.cwd();
const DEFAULT_OUTPUT_DIR = 'dist';
const OUTPUT_DIR = path.resolve(ROOT, process.env.BUILD_OUT_DIR || DEFAULT_OUTPUT_DIR);
const SITE_URL = 'https://eddyarriaga00.github.io/CS-Course-Atlas';
const { loadCatalog } = require('./lib/catalog');
const MODULES_DIR = path.join(OUTPUT_DIR, 'modules');
const GOOGLE_SITE_VERIFICATION_TOKEN = String(process.env.GOOGLE_SITE_VERIFICATION_TOKEN || '').trim();
const STATIC_COPY_EXCLUDES = new Set([
    '.git',
    '.github',
    '.gitignore',
    '.playwright-cli',
    'backups',
    'CHANGELOG.md',
    'dist',
    'docs',
    'node_modules',
    'output',
    'package-lock.json',
    'package.json',
    'README.md',
    'render.yaml',
    'scripts',
    'server',
    'tailwind.config.cjs',
    'tests',
    'test-results',
    'playwright.config.js'
]);

const CATEGORY_ROUTE_MAP = {
    dsa: '/dsa',
    java: '/java',
    git: '/git',
    assembly: '/assembly',
    discrete: '/discrete-math',
    python: '/python',
    cli: '/command-line',
    web: '/web',
    sql: '/sql',
    'how-computers-work': '/how-computers-work',
    cybersecurity: '/cybersecurity',
    ai: '/ai',
    networks: '/networks',
    javascript: '/javascript',
    'data-analysis': '/data-analysis',
    c: '/c',
    cpp: '/cpp',
    backend: '/backend',
    'software-engineering': '/software-engineering',
    docker: '/docker',
    'machine-learning': '/machine-learning',
    'interview-prep': '/interview-prep',
    os: '/operating-systems',
    architecture: '/computer-architecture',
    'linear-algebra': '/linear-algebra',
    statistics: '/statistics',
    compilers: '/compilers',
    'distributed-systems': '/distributed-systems',
    theory: '/theory',
    calculus: '/calculus',
    'digital-logic': '/digital-logic',
    'oop-design': '/oop-design',
    'programming-languages': '/programming-languages',
    'systems-programming': '/systems-programming',
    hci: '/hci',
    ethics: '/ethics',
    'numerical-computing': '/numerical-computing',
    'cloud-computing': '/cloud-computing',
    'computer-graphics': '/computer-graphics',
    'mobile-dev': '/mobile-dev',
    'game-dev': '/game-dev',
    'embedded-systems': '/embedded-systems',
    algorithms: '/algorithms',
    'database-systems': '/database-systems',
    'parallel-programming': '/parallel-programming',
    cryptography: '/cryptography',
    'deep-learning': '/deep-learning',
    nlp: '/nlp',
    'computer-vision': '/computer-vision',
    capstone: '/capstone',
    'game-design': '/game-design',
    'game-math': '/game-math',
    'game-engines': '/game-engines',
    'game-ai': '/game-ai',
    'multiplayer-games': '/multiplayer-games',
    'information-retrieval': '/information-retrieval',
    'formal-methods': '/formal-methods',
    'quantum-computing': '/quantum-computing',
    'robotics': '/robotics',
    'bioinformatics': '/bioinformatics'
};

const CATEGORY_LABEL_MAP = {
    dsa: 'Data Structures and Algorithms',
    java: 'Java',
    git: 'Git',
    assembly: 'x86-64 Assembly',
    discrete: 'Discrete Math',
    python: 'Python',
    cli: 'Command Line & Linux',
    web: 'Web Basics',
    sql: 'SQL & Databases',
    'how-computers-work': 'How Computers Work',
    cybersecurity: 'Cybersecurity Fundamentals',
    ai: 'AI Fundamentals',
    networks: 'Computer Networks',
    javascript: 'JavaScript in Depth',
    'data-analysis': 'Data Analysis with Python',
    c: 'C Programming',
    cpp: 'C++',
    backend: 'Backend & APIs',
    'software-engineering': 'Software Engineering',
    docker: 'Docker & Deployment',
    'machine-learning': 'Machine Learning',
    'interview-prep': 'Coding Interview Prep',
    os: 'Operating Systems',
    architecture: 'Computer Architecture',
    'linear-algebra': 'Linear Algebra for CS',
    statistics: 'Statistics for CS',
    compilers: 'Compilers & Interpreters',
    'distributed-systems': 'Distributed Systems',
    theory: 'Theory of Computation',
    calculus: 'Calculus for CS',
    'digital-logic': 'Digital Logic Design',
    'oop-design': 'Object-Oriented Design',
    'programming-languages': 'Programming Languages',
    'systems-programming': 'Systems Programming',
    hci: 'Human-Computer Interaction',
    ethics: 'Ethics & Society in Computing',
    'numerical-computing': 'Numerical Computing',
    'cloud-computing': 'Cloud Computing',
    'computer-graphics': 'Computer Graphics',
    'mobile-dev': 'Mobile App Development',
    'game-dev': 'Game Development',
    'embedded-systems': 'Embedded Systems',
    algorithms: 'Algorithm Design & Analysis',
    'database-systems': 'Database Systems',
    'parallel-programming': 'Parallel & Concurrent Programming',
    cryptography: 'Cryptography',
    'deep-learning': 'Deep Learning',
    nlp: 'Natural Language Processing',
    'computer-vision': 'Computer Vision',
    capstone: 'Senior Capstone Project',
    'game-design': 'Game Design Fundamentals',
    'game-math': 'Math and Physics for Games',
    'game-engines': 'Building Games with Godot',
    'game-ai': 'AI for Games',
    'multiplayer-games': 'Multiplayer Game Networking',
    'information-retrieval': 'Information Retrieval & Search Engines',
    'formal-methods': 'Formal Methods & Verification',
    'quantum-computing': 'Quantum Computing',
    'robotics': 'Robotics',
    'bioinformatics': 'Bioinformatics'
};

const ROUTE_PAGES = [
    {
        route: '/home',
        filename: 'home.html',
        title: 'CS Course Atlas Home | Beginner-Friendly Computer Science Learning',
        description: 'Start CS Course Atlas with beginner onboarding, guided paths, and links to tracks, modules, and study tools.',
        heading: 'CS Course Atlas Home',
        lead: 'Beginner-first CS learning with guided paths, course tracks, and interactive practice tools.',
        moduleCategory: 'all'
    },
    {
        route: '/tracks',
        filename: 'tracks.html',
        title: 'Course Tracks | CS Course Atlas',
        description: 'Browse all CS Course Atlas course tracks including DSA, Java, Git, Assembly, and Discrete Math.',
        heading: 'Course Tracks',
        lead: 'Choose a track and follow module pages in sequence.',
        moduleCategory: 'all'
    },
    {
        route: '/dsa',
        filename: 'dsa.html',
        title: 'DSA Track | CS Course Atlas',
        description: 'Explore Data Structures and Algorithms modules with direct links to crawlable module pages and interactive practice.',
        heading: 'Data Structures and Algorithms Track',
        lead: 'Interview-focused DSA learning with clear module progression.',
        moduleCategory: 'dsa'
    },
    {
        route: '/java',
        filename: 'java.html',
        title: 'Java Track | CS Course Atlas',
        description: 'Learn Java fundamentals, OOP, collections, concurrency, and practical workflows with crawlable module pages.',
        heading: 'Java Track',
        lead: 'Core Java modules from basics to advanced practice.',
        moduleCategory: 'java'
    },
    {
        route: '/git',
        filename: 'git.html',
        title: 'Git Track | CS Course Atlas',
        description: 'Learn Git and GitHub from your first commit to running an open-source project: staging, branches, merge conflicts, rebase and pull requests, git log, diff, blame and bisect, amend, reset, reflog and stash, forks and upstream, cherry-pick backports, tags and releases, .gitignore and hooks, with real recorded sessions and a practice terminal.',
        heading: 'Git Track',
        lead: 'Version control from first commit to open-source releases, for students and teams.',
        moduleCategory: 'git'
    },
    {
        route: '/assembly',
        filename: 'assembly.html',
        title: 'x86-64 Assembly | CS Course Atlas',
        description: 'Learn x86-64 assembly with complete NASM programs for Linux: system calls, registers and little-endian memory, flags and jumps, procedures and the stack, addressing modes, stack frames and recursion under the System V ABI, arrays, C strings and buffered output, calling printf and qsort from assembly, UTF-8 and safe number parsing, insertion sort and quicksort, bit manipulation, 128- and 256-bit arithmetic, branchless code, SSE2 floating point and SIMD, files, fork, pipes, brk and mmap, argc and argv, ELF and position-independent code, gcc -O0 and -O2 output, tail calls, loop unrolling, gdb, stack canaries, NX and ASLR, and a bytecode virtual machine.',
        heading: 'x86-64 Assembly',
        lead: 'What your C code really turns into, written by hand: from the first system call to big integers, SIMD, processes and a virtual machine.',
        moduleCategory: 'assembly'
    },
    {
        route: '/discrete-math',
        filename: 'discrete-math.html',
        title: 'Discrete Math Track | CS Course Atlas',
        description: 'A full college discrete math course in 12 modules worked by hand on paper, step by step: logic and proofs, predicate logic and rules of inference, sets, relations, closures and partial orders, induction, recurrences and generating functions, number theory and RSA, graph theory, spanning trees, Dijkstra and matchings, counting, inclusion–exclusion, Stirling and Catalan numbers, and probability with Bayes, expectation and variance.',
        heading: 'Discrete Math Track',
        lead: 'Math foundations for algorithms and systems, worked on paper like a notebook.',
        moduleCategory: 'discrete'
    },
    {
        route: '/python',
        filename: 'python.html',
        title: 'Intro to Programming with Python | CS Course Atlas',
        description: 'A first programming course in Python, from zero to a solid CS1: variables, decisions, loops, functions, lists and dictionaries, files and exceptions, text processing and JSON, classes and objects, recursion, searching and sorting, and a capstone project, with runnable examples.',
        heading: 'Intro to Programming with Python',
        lead: 'A true first course for complete beginners.',
        moduleCategory: 'python'
    },
    {
        route: '/command-line',
        filename: 'command-line.html',
        title: 'Command Line & Linux | CS Course Atlas',
        description: 'Learn the terminal from zero to real automation: files and folders, grep and pipes, permissions and PATH, shell scripts, find, xargs and regular expressions, sed, awk, sort, join and diff, processes, jobs, signals and trap, set -euo pipefail, tar and gzip, getopts, cron, SSH keys and dotfiles, with real recorded sessions and a practice terminal.',
        heading: 'Command Line & Linux',
        lead: 'The terminal skills every other course assumes.',
        moduleCategory: 'cli'
    },
    {
        route: '/web',
        filename: 'web.html',
        title: 'Web Basics: HTML, CSS & JavaScript | CS Course Atlas',
        description: 'Build real web pages from zero to a shipped app: HTML structure, CSS styling, interactive JavaScript, accessible forms with validation, ARIA and keyboard support, flexbox, grid, media and container queries, responsive images, DOM events and delegation, fetch, async/await and localStorage, ES modules, DevTools, performance and deploying a static site, with live previews.',
        heading: 'Web Basics: HTML, CSS & JavaScript',
        lead: 'Build pages you can see and share.',
        moduleCategory: 'web'
    },
    {
        route: '/sql',
        filename: 'sql.html',
        title: 'SQL & Databases | CS Course Atlas',
        description: 'Learn SQL from zero with real SQLite: SELECT, WHERE, GROUP BY, joins, designing tables with keys and constraints, subqueries and recursive CTEs, window functions, NULL logic, upserts and transactions, indexes and query plans, views and triggers, and an analytics project. Run every query in your browser.',
        heading: 'SQL & Databases',
        lead: 'Ask questions of data, then design your own database.',
        moduleCategory: 'sql'
    },
    {
        route: '/how-computers-work',
        filename: 'how-computers-work.html',
        title: 'How Computers Work | CS Course Atlas',
        description: 'Bits and bytes, binary and hex, how text, images and sound are stored, logic gates and an ALU built from NAND, latches, machine code, a stored-program CPU, caches and pipelines, how the operating system runs programs with processes, virtual memory and files, and what happens when you open a web page, with runnable Python.',
        heading: 'How Computers Work',
        lead: 'From bits to a running program.',
        moduleCategory: 'how-computers-work'
    },
    {
        route: '/cybersecurity',
        filename: 'cybersecurity.html',
        title: 'Cybersecurity Fundamentals | CS Course Atlas',
        description: 'Learn cybersecurity from zero: password hashing and two-factor login, encryption and HTTPS, phishing, SQL injection and XSS, the OWASP Top 10, sessions, JWTs and OAuth, TLS certificates, firewalls and VPNs, logging, threat modeling and incident response, with runnable Python.',
        heading: 'Cybersecurity Fundamentals',
        lead: 'How attacks work and how to stop them.',
        moduleCategory: 'cybersecurity'
    },
    {
        route: '/ai',
        filename: 'ai.html',
        title: 'AI Fundamentals | CS Course Atlas',
        description: 'Learn how AI really works from zero: data and features, models built in plain Python, a neural network trained from scratch, how language models work, honest evaluation and fairness, search, minimax and Q-learning, image recognition, embeddings and diffusion, and building with language models using retrieval, tools and guardrails.',
        heading: 'AI Fundamentals',
        lead: 'Understand the AI you use every day, and build some yourself.',
        moduleCategory: 'ai'
    },
    {
        route: '/networks',
        filename: 'networks.html',
        title: 'Computer Networks | CS Course Atlas',
        description: 'Learn how the internet works from packets up: IP addresses, subnets and routing, TCP and UDP, DNS, HTTP and HTTPS, REST APIs, Ethernet, ARP, switches and Wi-Fi, distance-vector, OSPF, BGP and IPv6, TCP flow and congestion control with CUBIC, BBR and QUIC, socket programming, HTTP/2 and HTTP/3, CDNs and network performance, with every idea simulated in runnable Python.',
        heading: 'Computer Networks',
        lead: 'From packets to the web.',
        moduleCategory: 'networks'
    },
    {
        route: '/javascript',
        filename: 'javascript.html',
        title: 'JavaScript in Depth | CS Course Atlas',
        description: 'Learn the JavaScript language itself, run with Node: types and equality, arrays, objects and JSON, scope and closures, this and classes, the event loop with promises and async/await, property descriptors, prototypes and mixins, symbols, iterators, generators, Map and Set, ES modules, error handling, immutability, strict mode, testing, currying, memoization, debounce and task queues.',
        heading: 'JavaScript in Depth',
        lead: 'The language behind the web, from values to async/await.',
        moduleCategory: 'javascript'
    },
    {
        route: '/data-analysis',
        filename: 'data-analysis.html',
        title: 'Data Analysis with Python | CS Course Atlas',
        description: 'Learn data analysis in plain, runnable Python: load CSV and JSON, clean messy data, summarise and group, draw text charts, join and reshape tables, work with dates, time zones, resampling and rolling windows, use confidence intervals and A/B tests honestly, and build KPI dashboards, reproducible reports and an end-to-end project.',
        heading: 'Data Analysis with Python',
        lead: 'From raw rows to a clear conclusion.',
        moduleCategory: 'data-analysis'
    },
    {
        route: '/c',
        filename: 'c.html',
        title: 'C Programming | CS Course Atlas',
        description: 'Learn C from the ground up in strict, warning-free C17: types, arrays and strings, pointers, malloc and free, structs, growable arrays and ownership, linked lists, hash tables and trees, macros, headers and linkage, undefined behaviour, bit masks, unions, function pointers, qsort, bsearch and safe text parsing.',
        heading: 'C Programming',
        lead: 'The language underneath everything.',
        moduleCategory: 'c'
    },
    {
        route: '/cpp',
        filename: 'cpp.html',
        title: 'C++ | CS Course Atlas',
        description: 'Learn modern C++ after C: std::string and references, classes and virtual functions, RAII and smart pointers, the standard library, templates and C++20 concepts, move semantics, lambdas, optional and variant, ranges, iterator categories and algorithms, comparators, error handling without exceptions and program design.',
        heading: 'C++',
        lead: 'Modern C++, from C to the standard library.',
        moduleCategory: 'cpp'
    },
    {
        route: '/backend',
        filename: 'backend.html',
        title: 'Backend & APIs | CS Course Atlas',
        description: 'Learn how backends work in runnable JavaScript: HTTP, REST routes with validation and pagination, repositories and SQL, password hashing, sessions and JWT, authorization, middleware, rate limiting, caching, testing and deployment, plus migrations, transactions, N+1 queries, connection pools, Redis, queues, idempotency, API versioning, OpenAPI, GraphQL, webhooks, observability and canary releases.',
        heading: 'Backend & APIs',
        lead: 'The server side of an app, from HTTP to production.',
        moduleCategory: 'backend'
    },
    {
        route: '/software-engineering',
        filename: 'software-engineering.html',
        title: 'Software Engineering | CS Course Atlas',
        description: 'Learn how teams build software that lasts, in runnable Python: unit tests with unittest, TDD and mocks, debugging, logging and error handling, clean code, SOLID and design patterns, user stories, code review and CI, then measurable requirements, Given/When/Then acceptance tests, Kanban flow metrics and Monte Carlo forecasts, code smells, refactoring, complexity metrics, linting and technical debt, layered, hexagonal and event-driven architecture, ADRs, CI/CD pipelines, semantic versioning, docs as code and legacy code.',
        heading: 'Software Engineering',
        lead: 'Testing, clean design, process, architecture and delivery.',
        moduleCategory: 'software-engineering'
    },
    {
        route: '/docker',
        filename: 'docker.html',
        title: 'Docker & Deployment | CS Course Atlas',
        description: 'Learn Docker and deployment with runnable Python models next to the real commands: containers versus VMs, images, registries, Dockerfiles, layer caching, multi-stage builds, volumes, networks, Docker Compose, healthchecks, CI/CD, rolling, blue-green and canary deployments, twelve-factor config and monitoring, then OCI images and digests, overlay filesystems, BuildKit caching, multi-platform images, SBOMs, scanning and signing, bridge networks, NAT, embedded DNS, volumes and backups, namespaces, cgroups, capabilities, seccomp and rootless containers, and Kubernetes pods, Deployments, Services, Ingress, ConfigMaps, Secrets, probes and autoscaling.',
        heading: 'Docker & Deployment',
        lead: 'Containers, Compose, production, internals and Kubernetes.',
        moduleCategory: 'docker'
    },
    {
        route: '/machine-learning',
        filename: 'machine-learning.html',
        title: 'Machine Learning | CS Course Atlas',
        description: 'Learn machine learning by writing every algorithm from scratch in plain Python: train/validation/test splits, scaling, baselines, overfitting, linear and ridge regression with gradient descent, logistic regression, k-NN, precision, recall and ROC, k-means, cross-validation and fairness, then decision trees with entropy and pruning, bagging, random forests, gradient boosting, SVMs, the kernel trick and SMO, hierarchical clustering, PCA, Gaussian mixtures with EM, DBSCAN and anomaly detection, the bias-variance decomposition, lasso and elastic net, nested cross-validation, data leakage, imbalanced data, calibration and an end-to-end project.',
        heading: 'Machine Learning',
        lead: 'From a framed question to ensembles, kernels and models you can trust.',
        moduleCategory: 'machine-learning'
    },
    {
        route: '/interview-prep',
        filename: 'interview-prep.html',
        title: 'Coding Interview Prep | CS Course Atlas',
        description: 'Prepare for coding interviews with worked problems in runnable Python: a step-by-step problem-solving framework, Big-O, hashing, two pointers, sliding windows, binary search on answers, prefix sums, monotonic stacks, intervals, linked lists, trees, BFS, DFS, topological sort, heaps, backtracking, dynamic programming, greedy algorithms, knapsack, longest increasing subsequence and interval DP, minimum window and meeting-room problems, the system design interview with capacity estimates, a URL shortener and a news feed, behavioural interviews with STAR, mock interviews, resumes and offers.',
        heading: 'Coding Interview Prep',
        lead: 'From brute force to the pattern, out loud.',
        moduleCategory: 'interview-prep'
    },
    {
        route: '/operating-systems',
        filename: 'operating-systems.html',
        title: 'Operating Systems | CS Course Atlas',
        description: 'Learn how operating systems work through runnable Python simulators: kernel and user mode, system calls, processes and the PCB, fork, exec and wait, pipes and signals, CPU scheduling (FCFS, SJF, SRTF, round robin, priority, MLFQ, CFS), threads, race conditions, mutexes, semaphores, deadlock and the Banker\'s algorithm, virtual memory, paging, the TLB, page replacement, inodes, links and journaling, then Peterson\'s algorithm and memory fences, ticket locks, monitors and condition variables, readers-writers, dining philosophers, deadlock detection, multi-level page tables, TLBs, copy-on-write, clock replacement, working sets and thrashing, file system layout, extents and FAT, crash consistency, disk scheduling, RAID, interrupts and DMA, device drivers, access control, setuid, virtual machines and a tiny OS simulator.',
        heading: 'Operating Systems',
        lead: 'What the kernel does, one simulator at a time, from processes to hypervisors.',
        moduleCategory: 'os'
    },
    {
        route: '/computer-architecture',
        filename: 'computer-architecture.html',
        title: 'Computer Architecture | CS Course Atlas',
        description: 'Learn computer architecture through runnable Python simulators: instruction set architecture, RISC vs CISC, RISC-V instruction encoding, calls and stack frames, the performance equation, the ALU and flags, single-cycle datapath and control, 5-stage pipelining with hazards, forwarding and stalls, caches (direct-mapped, set-associative, LRU, write-back, AMAT), virtual memory and the TLB, branch prediction, out-of-order execution, MESI cache coherence, SIMD and GPUs, and Amdahl\'s law, then pipeline registers, forwarding and hazard detection units, structural hazards, correlating and gshare predictors, branch target buffers, loop unrolling, register renaming, Tomasulo\'s algorithm, reorder buffers and speculation, superscalar and VLIW issue, cache geometry and VIPT, replacement policies and the three Cs, write policies, multi-level AMAT, MSI, MESI and directories, memory consistency models, vector processors, GPU SIMT and coalescing, the roofline model and a pipelined CPU capstone.',
        heading: 'Computer Architecture',
        lead: 'How hardware runs your code, one simulator at a time, from the ISA to GPUs.',
        moduleCategory: 'architecture'
    },
    {
        route: '/linear-algebra',
        filename: 'linear-algebra.html',
        title: 'Linear Algebra for CS | CS Course Atlas',
        description: 'Learn linear algebra for computer science with geometric intuition and runnable Python: vectors and projections, matrices as transformations, determinants, Gaussian elimination, least squares, eigenvectors, PageRank and PCA, then vector spaces and the four fundamental subspaces, diagonalisation and Markov chains, Gram–Schmidt and QR, the spectral theorem, LU, Cholesky and the SVD.',
        heading: 'Linear Algebra for CS',
        lead: 'Vectors and matrices, from arrows on a grid to the SVD.',
        moduleCategory: 'linear-algebra'
    },
    {
        route: '/statistics',
        filename: 'statistics.html',
        title: 'Statistics for CS | CS Course Atlas',
        description: 'Learn probability and statistics for computer science with runnable Python: Bayes theorem, distributions, the CLT, confidence intervals, the bootstrap, p-values and A/B testing, then joint distributions, covariance and MGFs, Chebyshev and Hoeffding bounds, t, chi-square and F tests, regression, ANOVA and logistic regression, Bayesian inference, power analysis and false discovery rate control.',
        heading: 'Statistics for CS',
        lead: 'Probability and statistics for programmers, from hash collisions to regression and Bayesian A/B tests.',
        moduleCategory: 'statistics'
    },
    {
        route: '/compilers',
        filename: 'compilers.html',
        title: 'Compilers & Interpreters | CS Course Atlas',
        description: 'Build a small programming language step by step in runnable Python: lexers with line and column positions, regular expressions and finite automata, grammars and BNF, recursive-descent and Pratt parsing, abstract syntax trees, tree-walking interpreters, environments and closures, type checking, three-address code, stack bytecode and virtual machines, constant folding, register allocation and garbage collection, then FIRST and FOLLOW sets, LL(1) tables, LR(0), SLR, LALR(1) and canonical LR(1) parsing, precedence and error recovery, basic blocks and control-flow graphs, dominators, dominance frontiers and SSA with phi functions, dataflow analysis (liveness, reaching definitions, available expressions), sparse conditional constant propagation, value numbering, loop-invariant code motion and strength reduction, instruction selection by tree tiling, graph-colouring register allocation, calling conventions and stack frames, copying and generational garbage collection, JIT compilation and an end-to-end compiler to a stack VM.',
        heading: 'Compilers & Interpreters',
        lead: 'Build your own language, from tokens to bytecode, SSA and register allocation.',
        moduleCategory: 'compilers'
    },
    {
        route: '/distributed-systems',
        filename: 'distributed-systems.html',
        title: 'Distributed Systems | CS Course Atlas',
        description: 'Learn distributed systems with deterministic, runnable Python simulations: partial failure, retries and idempotency, Lamport, vector and hybrid logical clocks, causal broadcast and Chandy-Lamport snapshots, replication, quorums, CAP and PACELC, linearizability checking and CRDTs, Raft, two-phase and three-phase commit, sagas and Spanner TrueTime, consistent hashing and queues, failure detectors, gossip, PBFT and deterministic simulation testing.',
        heading: 'Distributed Systems',
        lead: 'Many machines acting as one, simulated step by step, from clocks and consensus to transactions and fault injection.',
        moduleCategory: 'distributed-systems'
    },
    {
        route: '/theory',
        filename: 'theory.html',
        title: 'Theory of Computation | CS Course Atlas',
        description: 'Learn the theory of computation with runnable Python simulators: DFAs and NFAs, subset construction, regular expressions and Thompson\'s construction, DFA minimisation, the pumping lemma, context-free grammars, ambiguity, pushdown automata, CYK parsing, Turing machines, the Church-Turing thesis, decidability, the halting problem, reductions and Rice\'s theorem, P, NP, NP-completeness, Cook-Levin, 3-SAT and approximation, then DFA decision procedures and product constructions, closure under homomorphism and quotient, the Myhill-Nerode theorem, Hopcroft and Brzozowski minimisation, Brzozowski derivatives, Chomsky normal form, parse forests and ambiguity, PDA to CFG conversion, closure of context-free languages, deterministic PDAs, two-stack and counter machines, mapping reductions, the Post Correspondence Problem, linear bounded automata and computation histories, the recursion theorem and quines, the Cook-Levin tableau, subset sum and 3-colouring reductions, MAX-3SAT, inapproximability of TSP, kernels, coNP, PSPACE, TQBF, Savitch\'s theorem and generalized geography.',
        heading: 'Theory of Computation',
        lead: 'What can be computed, and how fast, with every machine you can run.',
        moduleCategory: 'theory'
    },
    {
        route: '/calculus',
        filename: 'calculus.html',
        title: 'Calculus for CS | CS Course Atlas',
        description: 'Learn calculus for computer science with runnable Python: limits and Big-O growth rates, derivatives and the chain rule behind backpropagation, Newton\'s method, gradient descent, Riemann sums and Simpson\'s rule, then substitution, integration by parts, partial fractions and improper integrals, convergence tests, power and Taylor series with error bounds, partial derivatives, gradients, Jacobians, Lagrange multipliers, double integrals, and differential equations with Euler, RK4, phase portraits and an SIR model.',
        heading: 'Calculus for CS',
        lead: 'Change and accumulation, from growth rates to differential equations.',
        moduleCategory: 'calculus'
    },
    {
        route: '/digital-logic',
        filename: 'digital-logic.html',
        title: 'Digital Logic Design | CS Course Atlas',
        description: 'Learn digital logic design with gate-level and RTL Python simulators: Boolean algebra, Karnaugh maps, NAND-only circuits, multiplexers, adders, ALUs, latches, flip-flops, counters, Moore and Mealy state machines, then Quine-McCluskey minimisation, Petrick\'s method and hazards, carry-lookahead and prefix adders, Booth multipliers, dividers, fixed and floating point, static timing analysis, clock skew, metastability and synchronizers, register files, SRAM, DRAM and FPGA LUTs, Verilog, ASM charts, datapath and controller design, testbenches and a small CPU.',
        heading: 'Digital Logic Design',
        lead: 'From gates and Boolean algebra to timing, memory and a CPU of your own.',
        moduleCategory: 'digital-logic'
    },
    {
        route: '/oop-design',
        filename: 'oop-design.html',
        title: 'Object-Oriented Design | CS Course Atlas',
        description: 'Learn object-oriented design in runnable Java 17: CRC cards, UML class diagrams, cohesion and coupling, value objects and entities, composition over inheritance, Liskov, interface segregation, dependency injection and the Law of Demeter, case studies like a parking lot, then factory method, abstract factory, builder, prototype, singleton and its problems, adapter, facade, proxy, decorator and composite, strategy, template method, observer, command with undo and memento, visitor and double dispatch, iterator, chain of responsibility, domain-driven design with aggregates, invariants, immutability and bounded contexts, sequence and state diagrams, seams, test doubles and a meeting-room booking capstone.',
        heading: 'Object-Oriented Design',
        lead: 'Design Java programs that stay easy to change, from modelling and patterns to domain design and testability.',
        moduleCategory: 'oop-design'
    },
    {
        route: '/programming-languages',
        filename: 'programming-languages.html',
        title: 'Programming Languages | CS Course Atlas',
        description: 'Compare how programming languages work, modelled in runnable Python: imperative, object-oriented, functional and logic paradigms, syntax and semantics, eager and lazy evaluation, a tiny Lisp, higher-order functions, tail calls, folds and pattern matching, static and dynamic typing, Hindley-Milner type inference, generics, variance, null safety, garbage collection and Rust ownership, lexical and dynamic scope, concurrency models and a mini-Prolog, then a Scheme interpreter with environments, closures, lexical and dynamic scope, letrec, tail calls and hygienic macros, the lambda calculus with capture-avoiding substitution, call-by-value, call-by-name and call-by-need, Church encodings and the Y combinator, type checkers, Hindley-Milner inference, parametric, ad-hoc and subtype polymorphism and type soundness, operational semantics, continuations and CPS, exceptions, generators and coroutines, escape analysis, regions and write barriers, CSP channels and software transactional memory.',
        heading: 'Programming Languages',
        lead: 'Why languages differ, and what each design choice buys you, from paradigms to interpreters, the lambda calculus and continuations.',
        moduleCategory: 'programming-languages'
    },
    {
        route: '/systems-programming',
        filename: 'systems-programming.html',
        title: 'Systems Programming | CS Course Atlas',
        description: 'Learn systems programming in C17 on Unix: the compiler and linker, Makefiles, gdb, sanitizers and Valgrind, memory layout, padding, bits and endianness, file descriptors, buffering, errno and mmap, fork, exec, pipes and signals, writing malloc with free lists, coalescing and arenas, sigaction, shared memory, message queues and epoll, pthreads, condition variables, C11 atomics and lock-free stacks, profiling, cache-friendly code, linkers, ELF and dynamic linking, and a tiny HTTP server.',
        heading: 'Systems Programming',
        lead: 'Write C programs that work with the operating system: builds, memory, files, processes and sockets.',
        moduleCategory: 'systems-programming'
    },
    {
        route: '/hci',
        filename: 'hci.html',
        title: 'Human-Computer Interaction | CS Course Atlas',
        description: 'Learn human-computer interaction and evidence-based UX design with live web pages: usability, mental models, Nielsen\'s heuristics, Hick\'s and Fitts\'s laws, visual hierarchy, WCAG contrast, forms, semantic HTML, keyboard focus, ARIA, user research, card sorting and usability testing, then working memory, Gestalt and colour-vision deficiency, microinteractions, validation and tree testing, heuristic evaluation, cognitive walkthroughs, SUS and A/B statistics, voice, VR and AI interfaces, dark-pattern audits and inclusive design.',
        heading: 'Human-Computer Interaction',
        lead: 'Design interfaces people can actually use, and test that they can.',
        moduleCategory: 'hci'
    },
    {
        route: '/ethics',
        filename: 'ethics.html',
        title: 'Ethics & Society in Computing | CS Course Atlas',
        description: 'Learn computing ethics with runnable Python: real cases such as Therac-25, the Boeing 737 MAX, Volkswagen, Equifax, Cambridge Analytica, COMPAS and Robodebt, ethical frameworks, the ACM, IEEE and Software Engineering codes, stakeholder analysis, consent, purpose limitation and data minimisation, k-anonymity, l-diversity and linkage attacks, differential privacy and privacy budgets, data retention, location data, GDPR, CCPA and HIPAA, fairness metrics and impossibility results, algorithm audits, Shapley explanations, recourse, algorithmic impact assessments, FMEA and fault trees, whistleblowing, open-source licences and SBOMs, automation and work, carbon, content moderation and accessibility.',
        heading: 'Ethics & Society in Computing',
        lead: 'The questions every engineer faces, made concrete with real cases and runnable code.',
        moduleCategory: 'ethics'
    },
    {
        route: '/numerical-computing',
        filename: 'numerical-computing.html',
        title: 'Numerical Computing | CS Course Atlas',
        description: 'Learn numerical computing with runnable Python: IEEE 754 floating point, machine epsilon, catastrophic cancellation, Kahan summation, bisection, Newton and secant methods, fixed-point iteration, Lagrange and Newton interpolation, Runge\'s phenomenon, cubic splines, Gaussian elimination with pivoting, LU decomposition, condition numbers, Jacobi and Gauss-Seidel, QR and least squares, adaptive and Gaussian quadrature, Monte Carlo integration, Runge-Kutta methods and stiff ODEs, then backward error and stability, compensated summation, interval arithmetic, sparse CSR matrices, SOR, conjugate gradients, preconditioning, golden-section search, BFGS, Nelder-Mead, constrained optimization, the FFT, variance reduction and the heat equation.',
        heading: 'Numerical Computing',
        lead: 'How computers do math with real numbers, and how to trust the answers.',
        moduleCategory: 'numerical-computing'
    },
    {
        route: '/cloud-computing',
        filename: 'cloud-computing.html',
        title: 'Cloud Computing | CS Course Atlas',
        description: 'Learn cloud computing with runnable Python models, vendor-neutral across AWS, Google Cloud and Azure: IaaS, PaaS and SaaS, shared responsibility, regions and zones, IAM, pricing, virtual machines, storage, VPC planning with CIDR, security groups, load balancers and DNS failover, autoscaling, serverless, managed databases, queues, Kubernetes, Terraform plan and apply, observability and disaster recovery, then erasure coding and durability math, object storage partitions and conditional writes, block volume IOPS and snapshots, synchronous standbys, read replicas and failover, multi-region data, cold starts and concurrency, streams and consumer groups, workflows with retries and compensation, idempotent consumers and the outbox, IAM policy evaluation with guardrails, boundaries and cross-account access, privilege escalation, KMS key rotation, network reachability and compliance as code, FinOps, commitments and spot, SLO burn-rate alerts, failover game days and a capstone architecture.',
        heading: 'Cloud Computing',
        lead: 'Run software on rented infrastructure, reason about it with models, and keep it secure, reliable and affordable, from first VM to capstone architecture.',
        moduleCategory: 'cloud-computing'
    },
    {
        route: '/computer-graphics',
        filename: 'computer-graphics.html',
        title: 'Computer Graphics | CS Course Atlas',
        description: 'Learn computer graphics by writing a renderer in JavaScript with live canvas pages: pixels, RGB, HSL and alpha, Bresenham lines, triangle rasterisation with edge functions, anti-aliasing and convolution, 2D and 3D transformation matrices, the model-view-projection chain, cameras, clipping and scene graphs, a z-buffer, Phong shading, textures and GLSL shaders, ray tracing and Bézier curves, then the full GPU pipeline with barycentric coordinates, early-z, depth precision and z-fighting, perspective-correct interpolation and homogeneous clipping, Blinn-Phong, mipmaps and texture filtering, normal mapping, shadow maps with bias and PCF, gamma, HDR and tone mapping, ray-triangle and ray-box intersection, refraction and Fresnel, bounding volume hierarchies, Monte Carlo path tracing, PBR with GGX, B-splines and subdivision, quaternions and slerp, skeletal animation and skinning, particle systems and a capstone renderer.',
        heading: 'Computer Graphics',
        lead: 'Draw images from first principles: rasterise, transform, shade and ray trace, one pixel at a time, up to a path tracer and a capstone renderer.',
        moduleCategory: 'computer-graphics'
    },
    {
        route: '/mobile-dev',
        filename: 'mobile-dev.html',
        title: 'Mobile App Development | CS Course Atlas',
        description: 'Learn mobile app development without tying yourself to one platform, with live phone-sized mock apps and SwiftUI, Jetpack Compose, React Native and Flutter compared side by side: native versus cross-platform versus web apps, the app lifecycle, declarative UI, density-independent layouts, safe areas and gestures, components and composition, navigation stacks, tabs and deep links, local and shared state with unidirectional data flow, virtualised lists, accessible mobile forms, API loading and error states with exponential backoff, offline-first caching with stale-while-revalidate, key-value, SQLite and file storage, sync conflicts and idempotent operations, tokens, Keychain, Keystore and biometrics, runtime permissions, push notifications through APNs and FCM, performance and battery budgets, testing and device matrices, publishing with TestFlight, Play tracks and staged rollouts, then app architecture with repositories, MVVM, MVI, process death and dependency injection, offline sync with schema migrations, outboxes, CRDTs, background work and delta sync, frame budgets, view recycling, image memory, battery and cold-start profiling, location, camera and EXIF, mobile accessibility audits, verified app links, choosing native or cross-platform, and a capstone app.',
        heading: 'Mobile App Development',
        lead: 'Build apps for phones: screens and navigation, state, data that works offline and shipping to the stores, up to app architecture, sync engines, performance and a capstone app.',
        moduleCategory: 'mobile-dev'
    },
    {
        route: '/game-dev',
        filename: 'game-dev.html',
        title: 'Game Development | CS Course Atlas',
        description: 'Learn game development by making complete 2D games from scratch in JavaScript on an HTML canvas, with every example a playable original game: state, update and draw, the game loop with requestAnimationFrame and a fixed timestep, keyboard and mouse input, pixel-art sprites and animation frames, game states and pause screens, vectors for movement, a platformer controller with gravity, variable jumps, coyote time and jump buffering, AABB and circle collision detection, tunnelling, tile-map collision response, cameras with dead zones and parallax, entity-component systems, seeded spawning and difficulty curves, score, lives, levels and localStorage saves, particles, screen shake, hit-stop and easing, Web Audio sound effects, enemy state machines, HUDs and menus, playtesting and balancing with simulated players, spatial grids and object pools, publishing on itch.io or GitHub Pages, and then deeper: input action maps, rebinding, dead zones, input buffers and deterministic replays, tuned jumps, smooth cameras with look-ahead and framing, slopes and one-way platforms, level data and autotiling, procedural caves and BSP dungeons, quadtrees, an entity-component-system, scene stacks, event buses, generational handles, data-driven content and versioned saves, audio mixing and adaptive music, tweens and particles, resolution-independent UI, accessibility options, profiling against a frame budget and a capstone game.',
        heading: 'Game Development',
        lead: 'Make a complete 2D game from scratch: the game loop, physics and collisions, game systems, enemies, menus and publishing, up to game feel, procedural levels, game architecture, polish and a capstone game.',
        moduleCategory: 'game-dev'
    },
    {
        route: '/embedded-systems',
        filename: 'embedded-systems.html',
        title: 'Embedded Systems | CS Course Atlas',
        description: 'Learn embedded systems programming in C17 on simulated microcontrollers, with real Arduino, AVR and STM32 code alongside: memory-mapped registers and volatile, bit fields, GPIO, linker scripts and startup code, timers, interrupts, debouncing, PWM and the ADC, UART, I2C and SPI with CRC-framed protocols and drivers, schedulers, watchdogs and host-side tests, then NVIC priorities and tail-chaining, atomic access and critical sections, input capture and software timers, RTOS internals, rate-monotonic and EDF schedulability, queues, semaphores and priority inheritance, fixed-point Q15 math, FIR and IIR filters, PID control with anti-windup, event-driven state machines, energy budgets and sleep modes, A/B bootloaders with CRC-32 and rollback, wear-levelled flash storage, HardFault handling and functional safety, and a battery-powered sensor-node capstone.',
        heading: 'Embedded Systems',
        lead: 'Program microcontrollers in C: registers and GPIO, timers and interrupts, serial protocols, and reliable real-time firmware.',
        moduleCategory: 'embedded-systems'
    },
    {
        route: '/algorithms',
        filename: 'algorithms.html',
        title: 'Algorithm Design & Analysis | CS Course Atlas',
        description: 'The upper-level algorithms course, worked by hand on paper step by step: asymptotic bounds and loop invariants, recurrences and the Master theorem, divide and conquer, Karatsuba and Strassen, greedy algorithms and exchange arguments, minimum spanning trees, dynamic programming, Bellman-Ford and Floyd-Warshall, Dijkstra\'s proof, network flow and max-flow min-cut, matching, amortized analysis, randomized quicksort, NP-completeness reductions, approximation algorithms and lower bounds, then recursion trees and Akra-Bazzi, median-of-medians selection, the FFT, adversary arguments, universal hashing, Karger\'s min cut, potential functions, union-find, difference constraints, Johnson\'s algorithm, Hall\'s and König\'s theorems, min-cost flow and the Hungarian method, linear programming and duality, LP rounding, list scheduling and Christofides, online algorithms with competitive analysis, and a capstone design problem.',
        heading: 'Algorithm Design & Analysis',
        lead: 'Design algorithms and prove them correct and fast, on paper: divide and conquer, greedy, dynamic programming, flows, randomization, hardness, linear programming and approximation.',
        moduleCategory: 'algorithms'
    },
    {
        route: '/database-systems',
        filename: 'database-systems.html',
        title: 'Database Systems | CS Course Atlas',
        description: 'Learn how databases work inside with runnable Python: disks and pages, slotted pages, buffer pools with LRU and clock, B+ tree indexes and extendible hashing, relational algebra, external merge sort, nested-loop, sort-merge and hash joins with I/O costs, cost-based query optimization and join ordering, the iterator model and SQLite query plans, ACID and conflict serializability, two-phase locking, deadlock detection, isolation levels and anomalies, MVCC and snapshot isolation, write-ahead logging and ARIES recovery, functional dependencies, BCNF and 3NF, LSM trees and column stores, B+ tree deletion, linear hashing, LSM compaction, Bloom filters, latch crabbing, vectorized execution, Grace and hybrid hash joins, histograms and cardinality estimation, dynamic-programming join ordering, intention locks, wait-die and wound-wait, timestamp ordering, optimistic concurrency control, write skew and serializable snapshot isolation, partitioning and replication, distributed joins, column compression, OLTP vs OLAP, NewSQL vs NoSQL and a tiny database engine capstone.',
        heading: 'Database Systems',
        lead: 'How a database engine stores, finds, protects and recovers your data, built in miniature.',
        moduleCategory: 'database-systems'
    },
    {
        route: '/parallel-programming',
        filename: 'parallel-programming.html',
        title: 'Parallel & Concurrent Programming | CS Course Atlas',
        description: 'Learn parallel and concurrent programming with deterministic Python simulations: concurrency vs parallelism, Amdahl and Gustafson measured, work, span and Brent\'s theorem, decomposition and work stealing, thread pools, condition variables, barriers and monitors, memory models, store buffers and happens-before, CAS, lock-free stacks and the ABA problem, false sharing and contention, parallel reduce and prefix sum, bitonic sort and parallel merge sort, MapReduce, GPU warps, divergence and memory coalescing, tiled matrix multiply and parallel BFS, actors, CSP channels, async/await event loops, linearizability, race detection and structured concurrency, then work-span recurrences and grain size, segmented scan, stream compaction and radix sort, sample sort and merge path, pointer jumping and list ranking, direction-optimizing BFS and connected components, data races versus race conditions, happens-before and DRF-SC, axiomatic memory models and litmus tests, lock-free and wait-free progress, epoch-based reclamation and hazard pointers, linearizability checking and model checking, CUDA kernels, grids and warps, coalescing and data layout, shared-memory tiling and bank conflicts, occupancy and latency hiding, warp-shuffle reductions, MPI point-to-point and collective algorithms, ring allreduce, bulk-synchronous parallel, MapReduce and Spark dataflow, strong and weak scaling, isoefficiency and a distributed heat-diffusion capstone.',
        heading: 'Parallel & Concurrent Programming',
        lead: 'Use every core, GPU and cluster node safely: reason about speedup, synchronise threads correctly, choose the right concurrency model and scale out.',
        moduleCategory: 'parallel-programming'
    },
    {
        route: '/cryptography',
        filename: 'cryptography.html',
        title: 'Cryptography | CS Course Atlas',
        description: 'Learn cryptography by building it from scratch in Python: Kerckhoffs\'s principle, the one-time pad and perfect secrecy, semantic security and IND-CPA games, block ciphers, SPNs and AES, ECB, CBC and CTR modes and nonce reuse, hash functions and the birthday bound, length extension and HMAC, authenticated encryption, AES-GCM and padding-oracle attacks, discrete logarithms, Diffie-Hellman, RSA with OAEP and the CRT, Schnorr signatures, elliptic curves, the TLS 1.3 handshake, password hashing with PBKDF2 and Argon2, Shamir secret sharing, Merkle trees, commitments, zero-knowledge proofs and post-quantum cryptography; then AES-128 round by round and AES-GCM against FIPS and NIST test vectors, Feistel networks and meet-in-the-middle, the number theory and real-world attacks behind RSA, side channels, P-256, ECDSA, X25519 and Ed25519 against their RFCs, authenticated key exchange, the TLS 1.3 key schedule against RFC 8448, OR-proofs, threshold signatures, ML-KEM and an end-to-end encrypted messenger with the Double Ratchet.',
        heading: 'Cryptography',
        lead: 'How secrets are kept and how real systems break: from perfect secrecy to AES-GCM, X25519, TLS 1.3 and post-quantum ML-KEM, built from scratch and checked against the standards.',
        moduleCategory: 'cryptography'
    },
    {
        route: '/deep-learning',
        filename: 'deep-learning.html',
        title: 'Deep Learning | CS Course Atlas',
        description: 'Learn deep learning by building it from scratch in Python: MLPs, softmax and cross-entropy, backpropagation and autograd engines, SGD, momentum and Adam, initialisation, dropout and batch norm, CNNs and ResNets, RNNs, LSTMs and embeddings, attention, transformer blocks and language models, then vector-Jacobian products, forward mode and gradient checking, convolution backprop, receptive fields and depthwise-separable convolutions, backprop through time, gradient clipping, teacher forcing and beam search, VAEs, GANs and diffusion, warmup schedules, mixed precision and honest evaluation.',
        heading: 'Deep Learning',
        lead: 'How modern neural networks really work: from backpropagation to transformers, diffusion and a capstone, every piece built from scratch.',
        moduleCategory: 'deep-learning'
    },
    {
        route: '/nlp',
        filename: 'nlp.html',
        title: 'Natural Language Processing | CS Course Atlas',
        description: 'Learn natural language processing by building it from scratch in Python: tokenisation, BPE, WordPiece and unigram tokenizers, morphology, n-gram language models, smoothing and perplexity, TF-IDF, naive Bayes and logistic regression, HMMs, CRFs and NER, CKY and dependency parsing, semantic roles and coreference, word2vec, seq2seq with attention, BERT, decoding and speculative decoding, prompting, machine translation with BLEU and chrF, summarisation with ROUGE, hybrid retrieval-augmented generation and honest evaluation.',
        heading: 'Natural Language Processing',
        lead: 'How computers work with text: from tokens and n-grams to tagging, parsing, embeddings, large language models and honest evaluation, every method built from scratch.',
        moduleCategory: 'nlp'
    },
    {
        route: '/computer-vision',
        filename: 'computer-vision.html',
        title: 'Computer Vision | CS Course Atlas',
        description: 'Learn computer vision by building it from scratch in JavaScript on generated images: the pinhole camera, colour spaces, Otsu thresholding, Canny edges and morphology, Harris corners, descriptor matching, homographies and RANSAC, CNNs, detection and segmentation, vision transformers, diffusion, then scale space and Hough transforms, camera calibration, epipolar geometry and dense stereo, optical flow, Kalman and multi-object tracking, anchors, COCO mAP, panoptic quality, watershed and honest evaluation.',
        heading: 'Computer Vision',
        lead: 'How computers extract meaning from images: from pixels, edges and features to CNNs, multiple-view geometry, tracking and honest evaluation, every method built from scratch.',
        moduleCategory: 'computer-vision'
    },
    {
        route: '/capstone',
        filename: 'capstone.html',
        title: 'Senior Capstone Project | CS Course Atlas',
        description: 'Plan, build, test, ship and present a substantial software project, following one realistic capstone from idea to demo day in Python: choosing a project, user stories and acceptance tests, proposals and success metrics, estimates, risks and burn-downs, architecture decision records, schema migrations, API design, scheduling and recommendation algorithms, accessibility, vertical slices, feature flags, testing strategy, security reviews, CI/CD, SLOs, documentation, demos and retrospectives, then interviews and literature reviews, critical-path proposals, RACI, burn-up charts, estimate calibration, team conflict, mutation testing, user studies, bootstrap intervals, load and accessibility audits, threats to validity, the final report, posters, open-source licensing, interview stories and a full 15-week timeline.',
        heading: 'Senior Capstone Project',
        lead: 'The final course of the degree: one realistic project, StudyBuddy, taken from proposal to design, build, release and final presentation, then studied again in depth: research, teamwork, evaluation and career.',
        moduleCategory: 'capstone'
    },
    {
        route: '/game-design',
        filename: 'game-design.html',
        title: 'Game Design Fundamentals | CS Course Atlas',
        description: 'A beginner game design course worked by hand on paper, no code needed: formal elements, core loops, the MDA framework and player motivation, paper prototyping and one-page design documents, probability and loot tables, DPS, cost curves and balance, game economies, difficulty curves and flow, level design and tutorials, branching narrative, game feel, accessibility, playtesting and data analysis, scope and production, and the ethics of loot boxes, then feedback loops, progression curves, inflation, pity systems, story structure, quests and dialogue, motivation models, onboarding, assist options, fair monetization, design documents, retention, pitching and a capstone one-page design.',
        heading: 'Game Design Fundamentals',
        lead: 'What makes games work, designed on paper: loops, mechanics and balance, levels and stories, playtesting and production, then economies, narrative worlds, player psychology and the final pitch.',
        moduleCategory: 'game-design'
    },
    {
        route: '/game-math',
        filename: 'game-math.html',
        title: 'Math and Physics for Games | CS Course Atlas',
        description: 'Learn the math and physics behind 2D games in JavaScript with live canvas pages: dot and cross products for field of view and facing, atan2 aiming, projection and reflection, interpolation and frame-rate-independent smoothing, local and world space, Euler, semi-implicit Euler and Verlet integration, springs, drag and impulses, launch angles, impulse-based collision response, fixed timesteps and tunnelling, the separating axis theorem, raycasting, broad phases, swept collisions, character controllers, Bezier and Catmull-Rom curves, easing, seeded randomness, noise and procedural generation, then affine transforms, look-at cameras, mouse picking, torque, friction, joints, stacking, contact manifolds, GJK, continuous collision, dynamic AABB trees, damped springs, interception, dice math and a tested physics sandbox.',
        heading: 'Math and Physics for Games',
        lead: 'The math game code runs every frame: vectors and angles, physics that stays stable, collisions in depth, curves, randomness and procedural worlds, then transforms, rigid bodies, contacts and a physics sandbox.',
        moduleCategory: 'game-math'
    },
    {
        route: '/game-engines',
        filename: 'game-engines.html',
        title: 'Building Games with Godot | CS Course Atlas',
        description: 'Learn to make games in Godot 4 with real GDScript 2.0 and scene trees beside live JavaScript models of each engine idea: the editor and project structure, nodes, scenes and instancing, the scene tree and node lifecycle, @export and @onready, signals, groups and autoloads, AnimatedSprite2D and AnimationPlayer, CharacterBody2D and move_and_slide, collision layers and masks, Area2D, TileMapLayer, Camera2D, state machines, Control anchors and containers, scene transitions, saving with FileAccess and JSON, tweens, audio and particles, NavigationAgent2D, RigidBody2D, input maps and gamepads, profiling and exporting to the Web and itch.io, then AnimationTree, blend spaces, tweens and inverse kinematics, terrains and custom tile data, navigation links and avoidance, Node3D, CSG and GridMap, shaders, particles, SubViewports, audio buses, custom resources, tool scripts and plugins, world saves, headless tests and an original capstone game.',
        heading: 'Building Games with Godot',
        lead: 'Make games in Godot 4: nodes, scenes and signals, a complete 2D level, the systems around it and shipping, then animation trees, 3D worlds, shaders, editor tools and a capstone game.',
        moduleCategory: 'game-engines'
    },
    {
        route: '/game-ai',
        filename: 'game-ai.html',
        title: 'AI for Games | CS Course Atlas',
        description: 'Learn how game characters decide, move, find paths and outwit players in JavaScript with live canvas pages: perception, decision and action loops built for fun, finite and hierarchical state machines, behaviour trees with a blackboard, utility AI with response curves, goal-oriented action planning, seek, flee, arrive and wander, pursuit and evasion, flocking, obstacle avoidance and formations, grids, waypoint graphs and navigation meshes, Dijkstra and A* with admissible heuristics, path smoothing and the funnel algorithm, hierarchical pathfinding, flow fields, replanning, vision cones and hearing, influence maps, minimax with alpha-beta pruning, Monte Carlo tree search, Q-learning and dynamic difficulty adjustment, then triangle navmeshes, jump point search, crowd flow fields, D* Lite, velocity obstacles, stealth detection, tactical position scoring, attack tokens, HTN planners, NPC schedules, moods and barks, hidden-information tree search, evolutionary tuning, reward shaping, AI directors and bot tournaments.',
        heading: 'AI for Games',
        lead: 'Make game characters feel alive: decisions, steering and flocking, pathfinding that scales, perception, strategy and learning, then navigation and squad tactics in depth, living characters, directors and a bot tournament.',
        moduleCategory: 'game-ai'
    },
    {
        route: '/multiplayer-games',
        filename: 'multiplayer-games.html',
        title: 'Multiplayer Game Networking | CS Course Atlas',
        description: 'Learn how online games stay responsive and in sync in JavaScript with live pages that simulate a server and its clients on a lossy network: latency, jitter and packet loss, client-server, peer-to-peer and relay architectures, UDP versus TCP and reliability layers, tick rate and snapshots, bit packing, quantisation and delta compression, client-side prediction, server reconciliation, entity interpolation, lag compensation, extrapolation and dead reckoning, deterministic lockstep, rollback netcode, interest management, object ownership, clock synchronisation, Elo matchmaking, dedicated servers, anti-cheat validation, server operations and testing with simulated bad networks, then varints and smallest-three quaternions, ack bitfields, message channels, fragmentation and congestion avoidance, rollback time sync, fixed-point determinism, desync debugging, replays, zone handoff, persistence, Glicko ratings, peeker\'s advantage, load testing, live updates and chat moderation.',
        heading: 'Multiplayer Game Networking',
        lead: 'Make online games feel instant and fair: measure the network, hide latency with prediction and interpolation, keep worlds in sync, and run matchmaking, servers and anti-cheat, then go deeper into protocols, determinism, large worlds and fair play with a complete simulated match.',
        moduleCategory: 'multiplayer-games'
    },
    {
        route: '/information-retrieval',
        filename: 'information-retrieval.html',
        title: 'Information Retrieval & Search Engines | CS Course Atlas',
        description: 'Learn how search engines work by building them from scratch in Python: tokenisation for search, inverted and positional indexes, Boolean retrieval with postings merges and skip pointers, phrase queries, index construction and compression with variable-byte and Elias-gamma codes, tf-idf and the vector space model, top-k with heaps, BM25, language-model retrieval with Dirichlet smoothing, spelling correction and autocomplete, precision, recall, MAP, nDCG and MRR, Rocchio relevance feedback, A/B tests and interleaving, learning to rank, polite web crawling, near-duplicate detection with MinHash, PageRank and HITS, dense retrieval, approximate nearest neighbours and hybrid search, then block postings, Elias-Fano and WAND, segment merging and sharding, noisy-channel spelling, query autocompletion, RM3 expansion and faceted search, LambdaRank, click models, contrastive training, product quantisation and late interaction, significance testing, recommenders, diversity, spam detection, query privacy and a capstone engine.',
        heading: 'Information Retrieval & Search Engines',
        lead: 'How search engines find, rank and evaluate: inverted indexes, BM25 and language models, evaluation and feedback, crawling, PageRank and vector search, then production indexes, query understanding, learned ranking and search as a product, all built from scratch.',
        moduleCategory: 'information-retrieval'
    },
    {
        route: '/formal-methods',
        filename: 'formal-methods.html',
        title: 'Formal Methods & Verification | CS Course Atlas',
        description: 'Learn to prove software correct in 8 modules worked by hand on paper step by step: specifications in predicate logic, preconditions, postconditions and contracts, data-structure invariants, Hoare logic, weakest preconditions, loop invariants and variants, verified array algorithms in Dafny, transition systems and state explosion, LTL and CTL, the model-checking labelling algorithm, Peterson\'s mutual exclusion in TLA+ style, SAT and the Tseitin transformation, DPLL and CDCL, SMT with linear arithmetic, bit-vectors and arrays, bounded model checking, symbolic execution, abstract interpretation and Rice\'s theorem, separation logic, BDDs, k-induction, Büchi automata, fairness, refinement, linearizability, CEGAR, proof assistants and a protocol verified from start to finish.',
        heading: 'Formal Methods & Verification',
        lead: 'Specify what software must do and prove that it does it: Hoare logic and invariants, model checking with temporal logic, and SAT and SMT solvers.',
        moduleCategory: 'formal-methods'
    },
    {
        route: '/quantum-computing',
        filename: 'quantum-computing.html',
        title: 'Quantum Computing | CS Course Atlas',
        description: 'Learn quantum computing by building a state-vector simulator from scratch in Python: qubits and Dirac notation, measurement and the Born rule, the Bloch sphere and single-qubit gates, tensor products, CNOT and Bell states, the CHSH game, teleportation, superdense coding and no-cloning, phase kickback, Deutsch-Jozsa, Bernstein-Vazirani, Grover search, the quantum Fourier transform and Shor factoring 15 and 21, then noise and decoherence, quantum error correction, NISQ hardware, VQE and QAOA, post-quantum cryptography and the honest limits of quantum advantage. The second half covers density matrices, quantum channels and tomography, phase estimation, Simon\'s algorithm, quantum counting and Hamiltonian simulation, stabiliser codes, the Steane and surface codes, magic states and resource estimates, variational training, qubit routing, error mitigation, BB84 quantum key distribution and BQP.',
        heading: 'Quantum Computing',
        lead: 'What quantum computers can and cannot do: qubits, entanglement, Grover and Shor on a simulator you build yourself, then noise, fault tolerance, error mitigation and an honest look at today\'s hardware.',
        moduleCategory: 'quantum-computing'
    },
    {
        route: '/robotics',
        filename: 'robotics.html',
        title: 'Robotics | CS Course Atlas',
        description: 'Learn robotics with live simulations you can watch in the browser: degrees of freedom and configuration space, 2D rotation and homogeneous transforms, forward and inverse kinematics with the Jacobian, differential-drive odometry, open and closed-loop control, PID tuning, dynamics, cubic, quintic and trapezoidal trajectories, integral windup and sensor delay, sensor noise, Bayes filters, Kalman filters, particle filters and Monte Carlo localisation, occupancy grids and SLAM, configuration-space planning with A*, PRM and RRT, pure pursuit, behaviour trees, ROS 2 concepts, and robot safety and ethics, then 3D rotations, Denavit-Hartenberg parameters, singularities, impedance control, grasping, RRT-Connect and RRT*, trajectory optimisation, multi-robot path finding, EKF localisation, ICP scan matching, pose-graph SLAM, LQR, model predictive control, Lyapunov stability, sim-to-real transfer and a delivery-robot capstone.',
        heading: 'Robotics',
        lead: 'Make machines move, sense and decide: kinematics and feedback control, Kalman and particle filters, mapping, motion planning and behaviour, then six-axis arms, SLAM, robot teams, modern control theory and a delivery-robot capstone, all simulated in live canvas pages.',
        moduleCategory: 'robotics'
    },
    {
        route: '/bioinformatics',
        filename: 'bioinformatics.html',
        title: 'Bioinformatics | CS Course Atlas',
        description: 'Learn bioinformatics algorithms from scratch in Python, with the biology explained from zero: DNA, RNA, proteins, the central dogma and the genetic code, mutations, GC skew and replication origins, k-mers and motif finding, open reading frames, edit distance, Needleman-Wunsch and Smith-Waterman alignment with BLOSUM62, affine gaps, multiple alignment and BLAST-style search, sequencing coverage, overlap and de Bruijn graph assembly with Eulerian paths, suffix arrays, the Burrows-Wheeler transform and FM-index read mapping, Jukes-Cantor distances, UPGMA and neighbour joining, parsimony, hidden Markov models for CpG islands, variant calling, GWAS and genetic privacy, then gene finding, Baum-Welch training, profile HMMs, motif discovery with EM and Gibbs sampling, E-value statistics, FASTQ trimming, mapping quality, VCF records and phasing, RNA-seq normalisation, differential expression, single-cell analysis, genetic drift, FST and population structure, likelihood phylogenetics, RNA folding, protein contact maps, pathway enrichment, reproducible pipelines and a capstone.',
        heading: 'Bioinformatics',
        lead: 'The algorithms behind modern biology: DNA as data, sequence alignment, genome assembly and read mapping, evolutionary trees and hidden Markov models, then variant calling, gene expression, populations, molecular structure and responsible practice, built from scratch in Python.',
        moduleCategory: 'bioinformatics'
    },
    {
        route: '/flashcards',
        filename: 'flashcards.html',
        title: 'Flashcards | CS Course Atlas',
        description: 'Use CS Course Atlas flashcards for quick review and memory reinforcement across CS topics.',
        heading: 'Flashcards',
        lead: 'Rapid review mode for concepts and definitions.',
        moduleCategory: 'all'
    },
    {
        route: '/quizzes',
        filename: 'quizzes.html',
        title: 'Interactive Quizzes | CS Course Atlas',
        description: 'Practice with interactive quizzes and interview-style question sets in CS Course Atlas.',
        heading: 'Interactive Quizzes',
        lead: 'Check understanding and strengthen problem-solving patterns.',
        moduleCategory: 'all'
    },
    {
        route: '/playground',
        filename: 'playground.html',
        title: 'Code Playground | CS Course Atlas',
        description: 'Run and test code examples in the CS Course Atlas playground while learning core CS concepts.',
        heading: 'Code Playground',
        lead: 'Hands-on experimentation across supported languages.',
        moduleCategory: 'all'
    },
    {
        route: '/notes',
        filename: 'notes.html',
        title: 'Notes and Library | CS Course Atlas',
        description: 'Create notes, revisit references, and organize your CS learning workflow with CS Course Atlas tools.',
        heading: 'Notes and Library',
        lead: 'Capture key ideas and retain concepts over time.',
        moduleCategory: 'all'
    },
    {
        route: '/support',
        filename: 'support.html',
        title: 'Support and Contact | CS Course Atlas',
        description: 'Contact support, share feedback, and help keep CS Course Atlas updated and free for students.',
        heading: 'Support and Contact',
        lead: 'Send feedback and keep the platform improving.',
        moduleCategory: 'all'
    },
    {
        route: '/about',
        filename: 'about.html',
        title: 'About CS Course Atlas | Creator, Scope, and Updates',
        description: 'Learn who built CS Course Atlas, what it supports now, what is in progress, and where to follow updates.',
        heading: 'About CS Course Atlas',
        lead: 'Project credibility, roadmap visibility, and direct links to updates.',
        moduleCategory: 'all'
    }
];

const GENERATED_ROOT_FILENAMES = new Set([
    ...ROUTE_PAGES.map((page) => page.filename),
    'robots.txt',
    'sitemap.html',
    'sitemap.xml',
    'sitemap.xsl'
]);

function isSamePath(left, right) {
    return path.resolve(left) === path.resolve(right);
}

function prepareOutputDirectory() {
    if (isSamePath(OUTPUT_DIR, ROOT)) return;
    fs.rmSync(OUTPUT_DIR, { recursive: true, force: true });
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

function copyStaticSourceFiles() {
    if (isSamePath(OUTPUT_DIR, ROOT)) return;
    const entries = fs.readdirSync(ROOT, { withFileTypes: true });
    entries.forEach((entry) => {
        const name = entry.name;
        if (STATIC_COPY_EXCLUDES.has(name)) return;
        if (name === 'modules') return;
        if (entry.isFile() && GENERATED_ROOT_FILENAMES.has(name)) return;

        const sourcePath = path.join(ROOT, name);
        if (isSamePath(sourcePath, OUTPUT_DIR)) return;
        const destinationPath = path.join(OUTPUT_DIR, name);

        if (entry.isDirectory()) {
            fs.cpSync(sourcePath, destinationPath, { recursive: true });
            return;
        }

        if (entry.isFile()) {
            fs.mkdirSync(path.dirname(destinationPath), { recursive: true });
            fs.copyFileSync(sourcePath, destinationPath);
        }
    });
}

function escapeHtml(value) {
    return String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function writeFile(filePath, contents) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, contents, 'utf8');
}

function toAbsolute(pathname) {
    const normalized = String(pathname || '/').startsWith('/') ? pathname : `/${pathname}`;
    return `${SITE_URL}${normalized}`;
}

function toRelative(pathname) {
    if (pathname === '/') return 'index.html';
    return String(pathname || '/').replace(/^\//, '');
}

function truncateDescription(value, max = 155) {
    const text = String(value || '').replace(/\s+/g, ' ').trim();
    if (!text) return '';
    if (text.length <= max) return text;
    return `${text.slice(0, Math.max(0, max - 3)).trimEnd()}...`;
}

function baseStyles() {
    // Same tokens and type as css/atlas.css so these pages read as part of the site.
    return `
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--text); font: 16px/1.65 "Instrument Sans", system-ui, -apple-system, "Segoe UI", sans-serif; -webkit-font-smoothing: antialiased; }
a { color: var(--accent); }
code { font: .86em "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace; background: var(--surface-2); border: 1px solid var(--border); padding: 1px 5px; border-radius: 5px; color: var(--text); overflow-wrap: anywhere; }
.seo-page { min-height: 100vh; }
.shell { width: min(100% - 32px, 980px); margin: 0 auto; }
.top-nav { position: sticky; top: 0; z-index: 5; background: color-mix(in srgb, var(--bg) 88%, transparent); backdrop-filter: blur(10px); border-bottom: 1px solid var(--border); }
.top-nav-inner { width: min(100% - 32px, 980px); margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 10px 18px; padding: 10px 0; flex-wrap: wrap; }
.brand-badge { display: inline-flex; align-items: center; gap: 10px; font-weight: 700; color: var(--text); text-decoration: none; font-size: 15px; }
.brand-icon { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 8px; background: var(--accent); color: var(--on-accent); font-size: 0; }
.brand-icon::before { content: "\\25C6"; font-size: 13px; }
.nav-links { display: flex; gap: 4px; flex-wrap: wrap; align-items: center; }
.nav-links a, .back-control { padding: 6px 10px; border-radius: 8px; font: 500 13.5px inherit; font-family: inherit; color: var(--text-2); text-decoration: none; background: none; border: 0; cursor: pointer; }
.nav-links a:hover, .back-control:hover { background: var(--surface-2); color: var(--text); }
main.shell { padding: 36px 0 64px; display: grid; gap: 16px; }
.hero { padding: 30px 0 10px; }
.hero-kicker { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-3); margin: 0 0 6px; }
.hero h1 { font-size: clamp(38px, 5.5vw, 66px); line-height: 1.02; letter-spacing: -.05em; margin: 0 0 12px; }
.hero p { color: var(--text-2); font-size: 18px; margin: 0; max-width: 70ch; }
.hero-meta-row, .module-meta-row { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 16px; }
.chip { display: inline-flex; align-items: center; font-size: 12.5px; font-weight: 600; padding: 3px 10px; border-radius: 999px; background: var(--surface-2); color: var(--text-2); }
.cta-row { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 22px; }
.cta { display: inline-flex; align-items: center; justify-content: center; height: 42px; padding: 0 16px; border-radius: 10px; font-weight: 600; font-size: 14.5px; text-decoration: none; border: 1px solid var(--border); background: var(--surface); color: var(--text); }
.cta:first-child { background: var(--accent); border-color: var(--accent); color: var(--on-accent); }
.panel { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 22px 24px; }
.panel h2 { font-size: 20px; letter-spacing: -.01em; margin: 0 0 10px; }
.panel h2:not(:first-child) { margin-top: 26px; }
.panel p, .panel li, .meta { color: var(--text-2); }
.panel ul, .panel ol { padding-left: 22px; margin: 0; }
.panel li { margin: 5px 0; }
.meta { font-size: 14px; }
.module-grid, .detail-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr)); gap: 12px; }
.module-card, .detail-card { border: 1px solid var(--border); border-radius: var(--radius); padding: 14px 16px; background: var(--bg); }
.module-card h3, .detail-card h3 { font-size: 15.5px; margin: 0 0 4px; }
.module-card p { font-size: 14px; margin: 0; color: var(--text-2); }
.detail-card b, .detail-card strong { display: block; }
.module-link { color: var(--text); text-decoration: none; font-weight: 600; }
.module-link:hover { color: var(--accent); }
.link-list { list-style: none; padding: 0 !important; }
.glossary-list { display: grid; gap: 10px; margin: 0; }
.glossary-list dt { font-weight: 700; }
.glossary-list dd { margin: 0 0 6px; color: var(--text-2); }
.table-wrap { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; font-size: 14px; }
th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid var(--border); }
.footer { border-top: 1px solid var(--border); padding: 20px 0 40px; color: var(--text-3); font-size: 13px; }
.footer a { color: var(--text-2); }
@media (max-width: 640px) { .panel { padding: 18px; } .hero p { font-size: 16.5px; } .nav-links a:not([href$="index.html"]), .back-control { display: none; } .nav-links a[href$="modules/index.html"], .nav-links a[href="index.html"]:not(:first-of-type) { display: none; } }
`;
}

function headTemplate({ title, description, canonicalPath, assetPrefix = '' }) {
    const normalizedAssetPrefix = String(assetPrefix || '').replace(/\\/g, '/');
    const cssPrefix = normalizedAssetPrefix && !normalizedAssetPrefix.endsWith('/')
        ? `${normalizedAssetPrefix}/`
        : normalizedAssetPrefix;
    const canonical = toAbsolute(canonicalPath);
    const safeTitle = escapeHtml(title);
    const safeDescription = escapeHtml(truncateDescription(description));
    const verificationMetaTag = GOOGLE_SITE_VERIFICATION_TOKEN
        ? `\n        <meta name="google-site-verification" content="${escapeHtml(GOOGLE_SITE_VERIFICATION_TOKEN)}">`
        : '';
    return `
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${safeTitle}</title>
        <meta name="description" content="${safeDescription}">
        <meta name="robots" content="index,follow,max-image-preview:large">
        <meta name="theme-color" content="#171717">
        <meta name="application-name" content="CS Course Atlas">
        <meta name="apple-mobile-web-app-title" content="CS Course Atlas">
        <meta name="apple-mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
        ${verificationMetaTag}
        <link rel="canonical" href="${canonical}">
        <meta property="og:type" content="website">
        <meta property="og:site_name" content="CS Course Atlas">
        <meta property="og:title" content="${safeTitle}">
        <meta property="og:description" content="${safeDescription}">
        <meta property="og:url" content="${canonical}">
        <meta property="twitter:card" content="summary_large_image">
        <meta property="twitter:title" content="${safeTitle}">
        <meta property="twitter:description" content="${safeDescription}">
        <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23171717'/%3E%3Cpath d='M16 6l9 10-9 10-9-10z' fill='white'/%3E%3C/svg%3E">
        <link rel="manifest" href="${cssPrefix}manifest.webmanifest">
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400&display=swap" rel="stylesheet">
        <link rel="stylesheet" href="${cssPrefix}css/theme.css?v=calm1">
        <script>try { const th = JSON.parse(localStorage.getItem('atlas-theme')); if (th === 'light' || th === 'dark') document.documentElement.dataset.theme = th; } catch {}</script>
        <style>${baseStyles()}</style>
    </head>`;
}

function backControlMarkup(fallbackHref) {
    return `<button type="button" class="back-control" data-back-fallback="${escapeHtml(fallbackHref)}">&#8592; Back</button>`;
}

function backControlScript() {
    return `<script>
    (() => {
        const controls = document.querySelectorAll('[data-back-fallback]');
        controls.forEach((control) => {
            control.addEventListener('click', (event) => {
                event.preventDefault();
                const fallback = control.getAttribute('data-back-fallback') || 'index.html';
                let hasSameOriginReferrer = false;
                try {
                    hasSameOriginReferrer =
                        Boolean(document.referrer) &&
                        new URL(document.referrer).origin === window.location.origin;
                } catch (error) {
                    hasSameOriginReferrer = false;
                }
                if (hasSameOriginReferrer && window.history.length > 1) {
                    window.history.back();
                    return;
                }
                window.location.href = fallback;
            });
        });
    })();
    </script>`;
}

// Set in main() from PUBLISHED_TRACKS; null means every track is published.
let publishedTrackSet = null;

function trackNavLinks() {
    return [['dsa', 'dsa.html', 'DSA'], ['java', 'java.html', 'Java'], ['git', 'git.html', 'Git'],
        ['assembly', 'assembly.html', 'Assembly'], ['discrete', 'discrete-math.html', 'Discrete Math'],
        ['python', 'python.html', 'Python'], ['cli', 'command-line.html', 'Command Line'], ['web', 'web.html', 'Web Basics'], ['sql', 'sql.html', 'SQL'], ['how-computers-work', 'how-computers-work.html', 'How Computers Work'], ['cybersecurity', 'cybersecurity.html', 'Cybersecurity'], ['ai', 'ai.html', 'AI'], ['networks', 'networks.html', 'Networks'], ['javascript', 'javascript.html', 'JavaScript'], ['data-analysis', 'data-analysis.html', 'Data Analysis'], ['c', 'c.html', 'C'], ['cpp', 'cpp.html', 'C++'], ['backend', 'backend.html', 'Backend'], ['software-engineering', 'software-engineering.html', 'Software Engineering'], ['docker', 'docker.html', 'Docker'], ['machine-learning', 'machine-learning.html', 'Machine Learning'], ['interview-prep', 'interview-prep.html', 'Interview Prep'], ['os', 'operating-systems.html', 'Operating Systems'], ['architecture', 'computer-architecture.html', 'Computer Architecture'], ['linear-algebra', 'linear-algebra.html', 'Linear Algebra'], ['statistics', 'statistics.html', 'Statistics'], ['compilers', 'compilers.html', 'Compilers'], ['distributed-systems', 'distributed-systems.html', 'Distributed Systems'], ['theory', 'theory.html', 'Theory of Computation'], ['calculus', 'calculus.html', 'Calculus'], ['digital-logic', 'digital-logic.html', 'Digital Logic'], ['oop-design', 'oop-design.html', 'OOD'], ['programming-languages', 'programming-languages.html', 'Programming Languages'], ['systems-programming', 'systems-programming.html', 'Systems Programming'], ['hci', 'hci.html', 'Human-Computer Interaction'], ['ethics', 'ethics.html', 'Ethics & Society'], ['numerical-computing', 'numerical-computing.html', 'Numerical Computing'], ['cloud-computing', 'cloud-computing.html', 'Cloud Computing'], ['computer-graphics', 'computer-graphics.html', 'Computer Graphics'], ['mobile-dev', 'mobile-dev.html', 'Mobile App Development'], ['game-dev', 'game-dev.html', 'Game Development'], ['game-design', 'game-design.html', 'Game Design'], ['game-math', 'game-math.html', 'Math and Physics for Games'], ['game-engines', 'game-engines.html', 'Building Games with Godot'], ['game-ai', 'game-ai.html', 'AI for Games'], ['multiplayer-games', 'multiplayer-games.html', 'Multiplayer Game Networking'], ['embedded-systems', 'embedded-systems.html', 'Embedded Systems'], ['algorithms', 'algorithms.html', 'Algorithms'], ['database-systems', 'database-systems.html', 'Database Systems'], ['parallel-programming', 'parallel-programming.html', 'Parallel & Concurrent Programming'], ['cryptography', 'cryptography.html', 'Cryptography'], ['deep-learning', 'deep-learning.html', 'Deep Learning'], ['nlp', 'nlp.html', 'Natural Language Processing'], ['computer-vision', 'computer-vision.html', 'Computer Vision'], ['capstone', 'capstone.html', 'Senior Capstone Project']]
        .filter(([category]) => !publishedTrackSet || publishedTrackSet.has(category))
        .map(([, href, label]) => `<a href="${href}">${label}</a>`)
        .join('\n                    ');
}

function routePageHtml(routeConfig, modules) {
    const moduleLinks = routeConfig.moduleCategory === 'all'
        ? modules.slice(0, 12)
        : modules.filter((item) => item.category === routeConfig.moduleCategory);
    const routeLabel = routeConfig.moduleCategory === 'all'
        ? 'All Tracks'
        : (CATEGORY_LABEL_MAP[routeConfig.moduleCategory] || routeConfig.heading);
    const moduleCards = moduleLinks.map((item) => `
        <article class="module-card">
            <div class="module-meta-row">
                <span class="chip">${escapeHtml(CATEGORY_LABEL_MAP[item.category] || 'Track')}</span>
                <span class="chip">${escapeHtml(item.difficulty || 'mixed')}</span>
            </div>
            <h3><a href="modules/${encodeURIComponent(item.id)}.html">${escapeHtml(item.title)}</a></h3>
            <p>${escapeHtml(truncateDescription(item.description, 118))}</p>
            <a class="module-link" href="modules/${encodeURIComponent(item.id)}.html">Open Module Page</a>
        </article>`).join('');

    const appHref = `index.html?route=${encodeURIComponent(routeConfig.route)}`;
    return `<!DOCTYPE html>
<html lang="en">
${headTemplate({
    title: routeConfig.title,
    description: routeConfig.description,
    canonicalPath: `/${routeConfig.filename}`,
    assetPrefix: ''
})}
<body class="seo-page">
    <div class="shell">
        <nav class="top-nav" aria-label="Primary route pages">
            <div class="top-nav-inner">
                <a class="brand-badge" href="index.html">
                    <span class="brand-icon">&#x1F9ED;</span>
                    <span>CS Course Atlas</span>
                </a>
                <div class="nav-links">
                    ${backControlMarkup(appHref)}
                    <a href="index.html">Open the app</a>
                    <a href="home.html">Home</a>
                    <a href="tracks.html">Tracks</a>
                    ${trackNavLinks()}
                    <a href="modules/index.html">Module Directory</a>
                    <a href="sitemap.html">Sitemap</a>
                </div>
            </div>
        </nav>
        <header class="hero">
            <p class="hero-kicker">CS Course Atlas</p>
            <h1>${escapeHtml(routeConfig.heading)}</h1>
            <p class="meta">${escapeHtml(routeConfig.lead)}</p>
            <div class="hero-meta-row">
                <span class="chip">Track Focus: ${escapeHtml(routeLabel)}</span>
                <span class="chip">${moduleLinks.length} Linked Module Pages</span>
            </div>
            <div class="cta-row">
                <a class="cta" href="${appHref}">Open the app</a>
                <a class="cta" href="modules/index.html">Browse Module Pages</a>
            </div>
        </header>
        <section class="panel">
            <h2>${escapeHtml(routeLabel)} Module Pages</h2>
            <div class="module-grid">
                ${moduleCards || '<p class="meta">No module pages available for this route yet.</p>'}
            </div>
        </section>
        <footer class="footer">
            <p>This route page is optimized for search indexing and mobile reading. Use Interactive App for full progress tracking and tools.</p>
        </footer>
    </div>
    ${backControlScript()}
</body>
</html>`;
}

function moduleIndexHtml(groupedModules) {
    const totalModules = Object.values(groupedModules).reduce((sum, list) => sum + (Array.isArray(list) ? list.length : 0), 0);
    const trackCount = Object.keys(groupedModules).length;
    const sections = Object.keys(groupedModules).map((category) => {
        const list = groupedModules[category] || [];
        const cards = list.map((item) => `
            <article class="module-card">
                <div class="module-meta-row">
                    <span class="chip">${escapeHtml(CATEGORY_LABEL_MAP[category] || category)}</span>
                    <span class="chip">${escapeHtml(item.difficulty || 'mixed')}</span>
                </div>
                <h3><a href="${encodeURIComponent(item.id)}.html">${escapeHtml(item.title)}</a></h3>
                <p>${escapeHtml(truncateDescription(item.description, 115))}</p>
                <a class="module-link" href="${encodeURIComponent(item.id)}.html">Open Module Page</a>
            </article>`).join('');
        return `<section class="panel">
            <h2>${escapeHtml(CATEGORY_LABEL_MAP[category] || category)}</h2>
            <div class="module-grid">${cards}</div>
        </section>`;
    }).join('');

    return `<!DOCTYPE html>
<html lang="en">
${headTemplate({
    title: 'Module Directory | CS Course Atlas',
    description: 'Browse crawlable module pages across DSA, Java, Git, Assembly, and Discrete Math.',
    canonicalPath: '/modules/index.html',
    assetPrefix: '../'
})}
<body class="seo-page">
    <div class="shell">
        <nav class="top-nav" aria-label="Directory navigation">
            <div class="top-nav-inner">
                <a class="brand-badge" href="../index.html">
                    <span class="brand-icon">&#x1F9ED;</span>
                    <span>CS Course Atlas</span>
                </a>
                <div class="nav-links">
                    ${backControlMarkup('../tracks.html')}
                    <a href="../index.html">Open the app</a>
                    <a href="../tracks.html">Track Pages</a>
                    <a href="../sitemap.html">Sitemap</a>
                </div>
            </div>
        </nav>
        <header class="hero">
            <p class="hero-kicker">CS Course Atlas</p>
            <h1>CS Course Atlas Module Directory</h1>
            <p class="meta">Every published module, each with a summary and a link to open it in the app.</p>
            <div class="hero-meta-row">
                <span class="chip">${totalModules} Modules Indexed</span>
                <span class="chip">${trackCount} Track Categories</span>
            </div>
            <div class="cta-row">
                <a class="cta" href="../index.html?route=%2Ftracks">Open the app</a>
                <a class="cta" href="../home.html">Go to Home Landing Page</a>
                <a class="cta" href="../sitemap.html">Open Sitemap</a>
            </div>
        </header>
        ${sections}
        <footer class="footer">
            <p>This directory mirrors core course tracks with mobile-friendly crawlable links for every module.</p>
        </footer>
    </div>
    ${backControlScript()}
</body>
</html>`;
}

function loadCourseCurriculum() {
    const curriculumPath = path.join(ROOT, 'js', 'course-curriculum.js');
    if (!fs.existsSync(curriculumPath)) return { tracks: {}, modules: {} };
    const sandbox = { window: {} };
    require('vm').runInNewContext(fs.readFileSync(curriculumPath, 'utf8'), sandbox);
    return sandbox.window.COURSE_CURRICULUM || { tracks: {}, modules: {} };
}

function findCurriculumUnit(curriculum, moduleId) {
    for (const units of Object.values(curriculum.tracks || {})) {
        const index = (units || []).findIndex((unit) => (unit.modules || []).includes(moduleId));
        if (index >= 0) return { unit: units[index], number: index + 1, count: units.length };
    }
    return null;
}

const en = (value) => (value && typeof value === 'object' ? (value.en || '') : '');
const enList = (value) => (value && Array.isArray(value.en) ? value.en : []);
// Course text marks code with backticks; show it as <code>.
const richText = (value) => escapeHtml(value).replace(/`([^`]+)`/g, '<code>$1</code>');
const paragraphs = (value) => String(value || '').split(/\n\n+/).map((block) => `<p>${richText(block)}</p>`).join('');
const listMarkup = (items) => items.length
    ? `<ul>${items.map((item) => `<li>${richText(item)}</li>`).join('')}</ul>`
    : '';

function moduleCurriculumSections(module, allModules, curriculum) {
    const entry = curriculum.modules?.[module.id];
    if (!entry) return '';
    const titleById = new Map(allModules.map((item) => [item.id, item.title]));
    const prerequisites = (entry.prerequisites || [])
        .filter((id) => titleById.has(id))
        .map((id) => `<li><a href="${encodeURIComponent(id)}.html">${escapeHtml(titleById.get(id))}</a></li>`)
        .join('');
    const glossary = (entry.definitions || [])
        .map((definition) => `<dt>${escapeHtml(en(definition.term))}</dt><dd>${richText(en(definition.definition))}</dd>`)
        .join('');
    const resources = (entry.resources || [])
        .filter((resource) => /^https:\/\//.test(String(resource.url || '')))
        .map((resource) => `<li><a href="${escapeHtml(resource.url)}" rel="noopener" target="_blank">${escapeHtml(en(resource.label))}</a></li>`)
        .join('');
    return `
        <section class="panel">
            <h2>Why It Matters</h2>
            ${paragraphs(en(entry.whyItMatters))}
            ${prerequisites ? `<h3>Before You Start</h3><ul class="link-list">${prerequisites}</ul>` : ''}
        </section>
        <section class="panel">
            <h2>What You Will Learn</h2>
            ${listMarkup(enList(entry.objectives))}
            <h3>Key Takeaways</h3>
            ${listMarkup(enList(entry.keyTakeaways))}
        </section>
        ${glossary ? `<section class="panel"><h2>Glossary</h2><dl class="glossary-list">${glossary}</dl></section>` : ''}
        <section class="panel">
            <h2>Common Mistakes</h2>
            ${listMarkup(enList(entry.pitfalls))}
            <h3>Practice</h3>
            ${listMarkup(enList(entry.practice))}
        </section>
        ${resources ? `<section class="panel"><h2>Further Reading</h2><ul class="link-list">${resources}</ul></section>` : ''}`;
}

function modulePageHtml(module, allModules, indexById, curriculum = { tracks: {}, modules: {} }) {
    const category = module.category;
    const route = CATEGORY_ROUTE_MAP[category] || '/tracks';
    const categoryLabel = CATEGORY_LABEL_MAP[category] || 'Course Track';
    const trackModuleCount = allModules.filter((item) => item.category === category).length;
    const trackModules = allModules.filter((item) => item.category === category);
    const trackIndex = trackModules.findIndex((item) => item.id === module.id);
    const previous = trackIndex > 0 ? trackModules[trackIndex - 1] : null;
    const next = trackIndex >= 0 && trackIndex < trackModules.length - 1 ? trackModules[trackIndex + 1] : null;
    const unitInfo = findCurriculumUnit(curriculum, module.id);
    const unitModuleIds = new Set(unitInfo ? unitInfo.unit.modules : []);
    const related = trackModules
        .filter((item) => item.id !== module.id)
        .sort((a, b) => Number(unitModuleIds.has(b.id)) - Number(unitModuleIds.has(a.id)))
        .slice(0, 6);
    const curriculumEntry = curriculum.modules?.[module.id];

    const prevLink = previous
        ? `<li><a href="${encodeURIComponent(previous.id)}.html">Previous: ${escapeHtml(previous.title)}</a></li>`
        : '';
    const nextLink = next
        ? `<li><a href="${encodeURIComponent(next.id)}.html">Next: ${escapeHtml(next.title)}</a></li>`
        : '';
    const appLink = `../index.html?route=${encodeURIComponent(route)}&module=${encodeURIComponent(module.id)}`;
    const trackPage = `${route.replace(/^\//, '')}.html`;
    const relatedCards = related.map((item) => `
        <article class="module-card">
            <div class="module-meta-row">
                <span class="chip">${escapeHtml(categoryLabel)}</span>
                <span class="chip">${escapeHtml(item.difficulty || 'mixed')}</span>
            </div>
            <h3><a href="${encodeURIComponent(item.id)}.html">${escapeHtml(item.title)}</a></h3>
            <p>${escapeHtml(truncateDescription(item.description, 112))}</p>
            <a class="module-link" href="${encodeURIComponent(item.id)}.html">Open Related Module</a>
        </article>`).join('');
    return `<!DOCTYPE html>
<html lang="en">
${headTemplate({
    title: `${module.title} Module | CS Course Atlas`,
    description: module.description,
    canonicalPath: `/modules/${module.id}.html`,
    assetPrefix: '../'
})}
<body class="seo-page">
    <div class="shell">
        <nav class="top-nav" aria-label="Module page navigation">
            <div class="top-nav-inner">
                <a class="brand-badge" href="../index.html">
                    <span class="brand-icon">&#x1F9ED;</span>
                    <span>CS Course Atlas</span>
                </a>
                <div class="nav-links">
                    ${backControlMarkup(`../${trackPage}`)}
                    <a href="../index.html">Open the app</a>
                    <a href="../${trackPage}">${escapeHtml(categoryLabel)} Track Page</a>
                    <a href="index.html">Module Directory</a>
                    <a href="../sitemap.html">Sitemap</a>
                </div>
            </div>
        </nav>
        <header class="hero">
            <p class="hero-kicker">${escapeHtml(categoryLabel)} course${unitInfo ? ` · Unit ${unitInfo.number}` : ''}</p>
            <h1>${escapeHtml(module.title)}</h1>
            <p class="meta">${richText(module.description)}</p>
            <div class="hero-meta-row">
                <span class="chip">Track: ${escapeHtml(categoryLabel)}</span>
                <span class="chip">Difficulty: ${escapeHtml(module.difficulty || 'mixed')}</span>
                ${unitInfo ? `<span class="chip">Unit ${unitInfo.number} of ${unitInfo.count}: ${escapeHtml(en(unitInfo.unit.title))}</span>` : ''}
                ${curriculumEntry?.minutes ? `<span class="chip">About ${curriculumEntry.minutes} min</span>` : ''}
            </div>
            <div class="cta-row">
                <a class="cta" href="${appLink}">Open this module</a>
                <a class="cta" href="../${trackPage}">${escapeHtml(categoryLabel)} course overview</a>
            </div>
        </header>
        ${moduleCurriculumSections(module, allModules, curriculum)}
        <section class="panel">
            <h2>Continue Learning</h2>
            <ul class="link-list">
                ${prevLink}
                ${nextLink}
                <li><a href="index.html">Open full module directory</a></li>
                <li><a href="../${trackPage}">Return to ${escapeHtml(categoryLabel)} track landing page</a></li>
            </ul>
        </section>
        <section class="panel">
            <h2>Related ${escapeHtml(categoryLabel)} Modules</h2>
            <div class="module-grid">${relatedCards || '<p class="meta">No related modules found.</p>'}</div>
        </section>
        <footer class="footer">
            <p>This crawlable module page is paired with an interactive in-app version for quizzes, flashcards, and progress sync.</p>
        </footer>
    </div>
    ${backControlScript()}
</body>
</html>`;
}

function buildSitemapEntries(routePages, modules) {
    const entries = new Map();
    const register = (pathname, label, section, priority = '0.7', changefreq = 'weekly') => {
        if (!entries.has(pathname)) {
            entries.set(pathname, { pathname, label, section, priority, changefreq });
        }
    };

    register('/', 'Root', 'Core', '1.0', 'weekly');
    register('/index.html', 'Interactive App', 'Core', '1.0', 'daily');
    register('/sitemap.html', 'Sitemap', 'Core', '0.6', 'weekly');
    register('/sitemap.xml', 'XML Sitemap', 'Core', '0.6', 'weekly');
    register('/privacy-policy.html', 'Privacy Policy', 'Trust', '0.5', 'monthly');
    register('/terms-of-use.html', 'Terms of Use', 'Trust', '0.5', 'monthly');
    register('/contact-support.html', 'Contact / Support', 'Trust', '0.5', 'monthly');
    register('/donations-refunds.html', 'Donations & Refunds', 'Trust', '0.5', 'monthly');
    register('/modules/index.html', 'Module Directory', 'Modules', '0.9', 'weekly');

    routePages.forEach((item) => {
        register(`/${item.filename}`, item.heading, 'Routes', item.route === '/home' || item.route === '/tracks' ? '0.9' : '0.8', 'weekly');
    });
    modules.forEach((item) => {
        register(`/modules/${item.id}.html`, item.title, 'Modules', '0.7', 'weekly');
    });

    return Array.from(entries.values()).sort((a, b) => a.pathname.localeCompare(b.pathname));
}

function generateSitemap(entries) {
    const today = new Date().toISOString().slice(0, 10);
    const urlEntries = entries.map((entry) => `  <url>
    <loc>${toAbsolute(entry.pathname)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`).join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="sitemap.xsl"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>
`;
}

function sitemapPageHtml(entries) {
    const sections = entries.reduce((acc, entry) => {
        if (!acc[entry.section]) acc[entry.section] = [];
        acc[entry.section].push(entry);
        return acc;
    }, {});
    const order = ['Core', 'Routes', 'Modules', 'Trust'];
    const blocks = order.map((section) => {
        const list = sections[section] || [];
        if (!list.length) return '';
        const cards = list.map((entry) => `
            <article class="module-card">
                <div class="module-meta-row">
                    <span class="chip">${escapeHtml(entry.changefreq)}</span>
                    <span class="chip">Priority ${escapeHtml(entry.priority)}</span>
                </div>
                <h3><a href="${escapeHtml(toRelative(entry.pathname))}">${escapeHtml(entry.label)}</a></h3>
                <p>${escapeHtml(entry.pathname)}</p>
                <a class="module-link" href="${escapeHtml(toRelative(entry.pathname))}">Open Page</a>
            </article>`).join('');
        return `<section class="panel">
            <h2>${escapeHtml(section)} Pages</h2>
            <div class="module-grid">${cards}</div>
        </section>`;
    }).join('');

    return `<!DOCTYPE html>
<html lang="en">
${headTemplate({
    title: 'Sitemap | CS Course Atlas',
    description: 'Human-readable sitemap for CS Course Atlas route pages, module pages, and trust pages.',
    canonicalPath: '/sitemap.html',
    assetPrefix: ''
})}
<body class="seo-page">
    <div class="shell">
        <nav class="top-nav" aria-label="Sitemap navigation">
            <div class="top-nav-inner">
                <a class="brand-badge" href="index.html">
                    <span class="brand-icon">&#x1F9ED;</span>
                    <span>CS Course Atlas</span>
                </a>
                <div class="nav-links">
                    ${backControlMarkup('tracks.html')}
                    <a href="index.html">Open the app</a>
                    <a href="tracks.html">Track Pages</a>
                    <a href="modules/index.html">Module Directory</a>
                    <a href="sitemap.xml">XML Sitemap</a>
                </div>
            </div>
        </nav>
        <header class="hero">
            <p class="hero-kicker">Crawlable Site Index</p>
            <h1>CS Course Atlas Sitemap</h1>
            <p class="meta">Human-readable page index for route pages, modules, and trust content.</p>
            <div class="hero-meta-row">
                <span class="chip">${entries.length} URLs Indexed</span>
                <span class="chip">Auto-generated from module + route maps</span>
            </div>
            <div class="cta-row">
                <a class="cta" href="sitemap.xml">Open XML Sitemap</a>
                <a class="cta" href="tracks.html">Open Track Pages</a>
                <a class="cta" href="modules/index.html">Open Module Directory</a>
            </div>
        </header>
        ${blocks}
        <footer class="footer">
            <p>${entries.length} indexed URLs generated automatically with mobile-friendly crawlable links.</p>
        </footer>
    </div>
    ${backControlScript()}
</body>
</html>`;
}

function generateSitemapXsl() {
    return `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0"
    xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
    xmlns:s="http://www.sitemaps.org/schemas/sitemap/0.9">
    <xsl:output method="html" encoding="UTF-8" indent="yes" />
    <xsl:template match="/">
        <html lang="en">
            <head>
                <meta charset="UTF-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                <title>CS Course Atlas XML Sitemap</title>
                <link rel="stylesheet" href="css/theme.css?v=calm1" />
                <style>
                    * { box-sizing: border-box; }
                    body { margin: 0; font: 16px/1.6 var(--font-ui); background: var(--bg); color: var(--text); }
                    .shell { width: min(100% - 32px, 1100px); margin: 20px auto; }
                    .top { display: flex; flex-wrap: wrap; gap: 12px; padding: 15px; border: 1px solid var(--border); }
                    a { color: var(--accent); text-underline-offset: 3px; }
                    .hero { padding: 30px 0; }
                    h1 { font-size: clamp(28px, 4vw, 48px); letter-spacing: -.045em; margin: 0; }
                    p { color: var(--text-2); }
                    .table-wrap { border: 1px solid var(--border); overflow: auto; }
                    table { width: 100%; min-width: 640px; border-collapse: collapse; }
                    th, td { text-align: left; padding: 9px 12px; border-bottom: 1px solid var(--border); }
                    th { background: var(--surface-2); }
                </style>
            </head>
            <body>
                <div class="shell">
                    <nav class="top">
                        <a href="index.html">Open the app</a>
                        <a href="tracks.html">Track Pages</a>
                        <a href="modules/index.html">Module Directory</a>
                        <a href="sitemap.html">HTML Sitemap</a>
                    </nav>
                    <section class="hero">
                        <h1>CS Course Atlas XML Sitemap</h1>
                        <p>Styled XML sitemap view with mobile-friendly scrolling.</p>
                    </section>
                    <div class="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>URL</th>
                                    <th>Last Modified</th>
                                    <th>Change Frequency</th>
                                    <th>Priority</th>
                                </tr>
                            </thead>
                            <tbody>
                                <xsl:for-each select="s:urlset/s:url">
                                    <tr>
                                        <td><a href="{s:loc}"><xsl:value-of select="s:loc" /></a></td>
                                        <td><xsl:value-of select="s:lastmod" /></td>
                                        <td><xsl:value-of select="s:changefreq" /></td>
                                        <td><xsl:value-of select="s:priority" /></td>
                                    </tr>
                                </xsl:for-each>
                            </tbody>
                        </table>
                    </div>
                </div>
            </body>
        </html>
    </xsl:template>
</xsl:stylesheet>
`;
}

function generateRobots() {
    return `User-agent: *
Allow: /

Sitemap: ${toAbsolute('/sitemap.xml')}
`;
}

function main() {
    prepareOutputDirectory();
    copyStaticSourceFiles();

    const catalog = loadCatalog();
    const curriculum = loadCourseCurriculum();
    const sequence = catalog.MODULE_LEARNING_SEQUENCE;
    const metadataById = new Map(catalog.modules.map((module) => [module.id, module]));

    const modules = sequence.map((id) => {
        const { title, description, difficulty } = metadataById.get(id);
        return { id, title, description, difficulty, category: catalog.MODULE_CATEGORY_BY_ID[id] || 'dsa' };
    });

    // Only publish pages for tracks listed in publishedTracks in data/module-catalog.json.
    const publishedTracks = new Set(catalog.PUBLISHED_TRACKS);
    const isPublished = (category) => publishedTracks.has(category);
    publishedTrackSet = publishedTracks;
    for (let index = modules.length - 1; index >= 0; index -= 1) {
        if (!isPublished(modules[index].category)) modules.splice(index, 1);
    }
    const routePages = ROUTE_PAGES.filter((page) => page.moduleCategory === 'all' || isPublished(page.moduleCategory));

    modules.sort((a, b) => sequence.indexOf(a.id) - sequence.indexOf(b.id));
    const indexById = new Map(modules.map((item, index) => [item.id, index]));
    const grouped = modules.reduce((acc, item) => {
        if (!acc[item.category]) acc[item.category] = [];
        acc[item.category].push(item);
        return acc;
    }, {});

    routePages.forEach((routeConfig) => {
        const html = routePageHtml(routeConfig, modules);
        writeFile(path.join(OUTPUT_DIR, routeConfig.filename), html);
    });

    writeFile(path.join(MODULES_DIR, 'index.html'), moduleIndexHtml(grouped));
    modules.forEach((module) => {
        const html = modulePageHtml(module, modules, indexById, curriculum);
        writeFile(path.join(MODULES_DIR, `${module.id}.html`), html);
    });

    require('./version-assets').versionAssets(OUTPUT_DIR);

    const sitemapEntries = buildSitemapEntries(routePages, modules);
    writeFile(path.join(OUTPUT_DIR, 'sitemap.html'), sitemapPageHtml(sitemapEntries));
    writeFile(path.join(OUTPUT_DIR, 'sitemap.xml'), generateSitemap(sitemapEntries));
    writeFile(path.join(OUTPUT_DIR, 'sitemap.xsl'), generateSitemapXsl());
    writeFile(path.join(OUTPUT_DIR, 'robots.txt'), generateRobots());

    console.log(
        `Generated ${routePages.length} route pages, ${modules.length} module pages, and sitemap assets in ${OUTPUT_DIR}.`
    );
}

main();
