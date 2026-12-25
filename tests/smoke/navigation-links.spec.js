const { test, expect } = require('@playwright/test');
const { mockApi } = require('./helpers/api-mock');

const CRITICAL_PAGES = [
    '/index.html',
    '/data/atlas-data.json',
    '/data/lessons/java.json',
    '/data/lessons/python.json',
    '/css/atlas.css',
    '/js/atlas.js',
    '/manifest.webmanifest',
    '/privacy-policy.html',
    '/terms-of-use.html',
    '/contact-support.html',
    '/donations-refunds.html',
    '/.well-known/security.txt',
    '/sitemap.xml'
];

const ROUTES = ['home', 'courses', 'course-python', 'm-python-first-programs', 'm-python-collections', 'm-python-files-errors', 'm-python-algorithms-projects', 'course-cli', 'm-cli-files-folders', 'm-cli-shell-scripts', 'm-cli-find-search', 'm-cli-scripting-projects', 'course-web', 'm-web-html', 'm-web-project', 'm-web-forms-accessibility', 'm-web-tooling-deploy', 'course-sql', 'm-sql-joins', 'm-sql-window-functions', 'm-sql-indexes-performance', 'course-how-computers-work', 'm-hcw-hardware', 'm-hcw-logic-gates', 'm-hcw-networks-internet', 'course-cybersecurity', 'm-sec-attacks', 'm-sec-web-security', 'm-sec-incident-response', 'course-ai', 'm-ai-neural', 'm-ai-language', 'm-ai-search-games', 'm-ai-using-llms-responsibly', 'course-networks', 'm-net-ip', 'm-net-web', 'm-net-link-layer', 'm-net-sockets-apps', 'course-javascript', 'm-js-foundations', 'm-js-async', 'm-js-objects-prototypes', 'm-js-functional-patterns', 'course-data-analysis', 'm-da-loading', 'm-da-telling', 'm-da-reshaping-joining', 'm-da-visualization-reporting', 'course-c', 'm-c-basics', 'm-c-pointers', 'm-c-data-structures', 'm-c-bits-and-io', 'course-cpp', 'm-cpp-basics', 'm-cpp-memory', 'm-cpp-templates', 'm-cpp-error-design', 'course-backend', 'm-be-http', 'm-be-production', 'm-be-caching-queues', 'm-be-testing-observability', 'course-software-engineering', 'm-se-testing', 'm-se-teamwork', 'm-se-refactoring-quality', 'm-se-delivery-maintenance', 'course-docker', 'm-dk-containers', 'm-dk-compose', 'm-dk-container-internals', 'm-dk-kubernetes-intro', 'course-machine-learning', 'm-ml-workflow', 'm-ml-classification', 'm-ml-svm-kernels', 'm-ml-model-selection', 'course-interview-prep', 'm-ip-approach', 'm-ip-advanced', 'm-ip-dynamic-programming', 'm-ip-system-design', 'course-os', 'm-os-processes', 'm-os-memory-files', 'm-os-synchronization', 'm-os-io-security-virtualization', 'course-architecture', 'm-arch-isa', 'm-arch-memory', 'm-arch-pipelining', 'm-arch-parallel-gpus', 'course-linear-algebra', 'm-la-vectors', 'm-la-applications', 'm-la-vector-spaces', 'm-la-svd-decompositions', 'course-statistics', 'm-st-probability', 'm-st-testing', 'm-st-limit-theorems', 'm-st-bayesian-design', 'course-compilers', 'm-cmp-lexing', 'm-cmp-codegen', 'm-cmp-ir-ssa', 'm-cmp-backend-runtime', 'course-distributed-systems', 'm-ds-foundations', 'm-ds-scale', 'm-ds-time-ordering', 'm-ds-fault-tolerance', 'course-theory', 'm-toc-automata', 'm-toc-complexity', 'm-toc-regular-in-depth', 'm-toc-np-completeness', 'course-calculus', 'm-calc-limits', 'm-calc-integrals', 'm-calc-series', 'm-calc-differential-equations', 'course-digital-logic', 'm-dl-boolean', 'm-dl-fsm', 'm-dl-minimization', 'm-dl-hdl-design', 'course-oop-design', 'm-ood-modelling', 'm-ood-case-studies', 'm-ood-behavioral-patterns', 'm-ood-testable-design', 'course-systems-programming', 'm-sp-tooling', 'm-sp-processes', 'm-sp-allocators', 'm-sp-debugging-performance', 'course-hci', 'm-hci-foundations', 'm-hci-research', 'm-hci-cognition-perception', 'm-hci-emerging-ethical', 'course-programming-languages', 'm-pl-paradigms', 'm-pl-features', 'm-pl-interpreters', 'm-pl-semantics-control', 'course-numerical-computing', 'm-nc-floats', 'm-nc-calculus-odes', 'm-nc-conditioning-stability', 'm-nc-fft-monte-carlo', 'course-cloud-computing', 'm-cl-foundations', 'm-cl-operations', 'm-cl-security-iam', 'm-cl-cost-reliability', 'course-computer-graphics', 'm-cg-raster', 'm-cg-advanced', 'm-cg-rasterization-pipeline', 'm-cg-curves-animation', 'course-mobile-dev', 'm-mob-foundations', 'm-mob-shipping', 'm-mob-architecture-state', 'm-mob-platform-features', 'course-game-dev', 'm-gd-loop', 'm-gd-ship', 'm-gd-input-camera', 'm-gd-audio-ui-polish', 'course-embedded-systems', 'm-emb-foundations', 'm-emb-comms', 'm-emb-rtos', 'm-emb-low-power-reliability', 'course-algorithms', 'm-alg-analysis', 'm-alg-hardness', 'm-alg-randomized-amortized', 'm-alg-approx-lp', 'course-database-systems', 'm-dbs-storage', 'm-dbs-transactions', 'm-dbs-indexing', 'm-dbs-distributed-modern', 'course-parallel-programming', 'm-par-foundations', 'm-par-concurrency-models', 'm-par-algorithms', 'm-par-distributed-hpc', 'course-cryptography', 'm-cry-foundations', 'm-cry-protocols', 'm-cry-block-ciphers', 'm-cry-advanced-protocols', 'course-deep-learning', 'm-dl-foundations', 'm-dl-transformers', 'm-dl-autograd', 'm-dl-generative-practice', 'course-nlp', 'm-nlp-text', 'm-nlp-llms', 'm-nlp-tokenization-morphology', 'm-nlp-generation-evaluation', 'course-computer-vision', 'm-cv-images', 'm-cv-deep', 'm-cv-geometry', 'm-cv-detection-segmentation', 'course-capstone', 'm-cap-research-proposal', 'm-cap-presenting-career', 'm-cap-planning', 'm-cap-shipping', 'course-game-design', 'm-gdes-foundations', 'm-gdes-testing', 'm-gdes-systems-economy', 'm-gdes-production-pitch', 'course-game-math', 'm-gm-vectors-trig', 'm-gm-curves-procedural', 'm-gm-rigid-bodies', 'm-gm-motion-probability', 'course-game-engines', 'm-godot-basics', 'm-godot-ship', 'm-godot-animation', 'm-godot-architecture', 'course-game-ai', 'm-gai-decisions', 'm-gai-advanced', 'm-gai-tactics', 'm-gai-learning-directors', 'course-multiplayer-games', 'm-mp-foundations', 'm-mp-production', 'm-mp-deterministic', 'm-mp-fair-play', 'course-information-retrieval', 'm-ir-index-engineering', 'm-ir-search-products', 'm-ir-indexing', 'm-ir-web', 'course-formal-methods', 'm-fm-specification', 'm-fm-model-checking', 'm-fm-program-proofs', 'm-fm-abstraction-practice', 'course-quantum-computing', 'm-qc-algorithms-depth', 'm-qc-near-term', 'm-qc-qubits', 'm-qc-algorithms', 'course-robotics', 'm-rob-kinematics', 'm-rob-estimation', 'm-rob-manipulation', 'm-rob-systems', 'course-bioinformatics', 'm-bio-sequence-models', 'm-bio-structure-practice', 'm-bio-sequences', 'm-bio-genomes', 'course-assembly', 'm-assembly-registers-memory', 'm-assembly-c-interop', 'm-assembly-floating-point-simd', 'm-assembly-compiler-output', 'course-ethics', 'm-eth-foundations', 'm-eth-society', 'm-eth-professional-responsibility', 'm-eth-tech-and-society', 'course-java', 'course-git', 'course-discrete', 'course-dsa', 'm-java-basics', 'm-git-basics-workflow', 'm-git-history-undo', 'm-git-collaboration', 'm-discrete-graph-theory', 'm-discrete-induction-recursion', 'm-discrete-number-theory', 'm-discrete-predicate-logic', 'm-discrete-probability-expectation', 'practice', 'quizzes', 'flashcards', 'challenges', 'projects', 'project-py-gradebook', 'project-da-weather-report', 'playground', 'plan', 'notes', 'glossary', 'roadmap'];

test.describe('Navigation', () => {
    test('critical pages return non-error HTTP responses', async ({ request }) => {
        for (const pagePath of CRITICAL_PAGES) {
            const response = await request.get(pagePath);
            expect(response.ok(), `Expected successful response for ${pagePath}`).toBeTruthy();
        }
    });

    // About 30 pages per test, so the groups run side by side and each has the full time limit.
    for (const width of [1366, 390]) {
        for (let start = 0; start < ROUTES.length; start += 30) {
            const group = ROUTES.slice(start, start + 30);
            test(`pages ${start + 1}-${start + group.length} render at ${width}px without errors or sideways scrolling`, async ({ page }) => {
                const errors = [];
                page.on('pageerror', (error) => errors.push(error.message));
                await mockApi(page);
                await page.setViewportSize({ width, height: 900 });
                for (const route of group) {
                    await page.goto(`/index.html#${route}`);
                    await expect(page.locator('#main section h1').first(), route).toBeVisible();
                    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
                    expect(overflow, `${route} at ${width}px`).toBe(false);
                }
                expect(errors).toEqual([]);
            });
        }
    }

    test('a beginner lands on the path and starts with Python', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#home');
        await expect(page.locator('.path-stage')).toHaveCount(3);
        await expect(page.locator('.path-tile')).toHaveCount(9);
        await expect(page.locator('.path-tile').first()).toContainText('Python');
        // Home shows one tile per subject; a tile opens the Courses page filtered to that subject.
        await expect(page.locator('.subject-tile')).toHaveCount(8);
        await expect(page.locator('.cat-group')).toHaveCount(0);
        await page.locator('.subject-tile[data-v="languages"]').click();
        await expect(page).toHaveURL(/#courses$/);
        await expect(page.locator('.chip[data-action="home-cat"][data-v="languages"]')).toHaveAttribute('aria-pressed', 'true');
        await expect(page.locator('#catalog ~ .courses .card').first()).toContainText('Python');
        // The Courses page groups every course by subject, with availability and level filters.
        await page.locator('.chip[data-action="home-cat"][data-v="all"]').click();
        await expect(page.locator('.cat-group')).toHaveCount(8);
        const total = Number(await page.locator('.chip[data-action="home-cat"][data-v="all"] .chip-n').textContent());
        expect(total).toBeGreaterThan(20);
        await expect(page.locator('.cat-tile')).toHaveCount(total);
        await page.locator('[data-action="cat-filter"][data-k="status"][data-v="live"]').click();
        await expect(page.locator('.cat-tile.soon')).toHaveCount(0);
        await expect(page.locator('.cat-tile').first()).toBeVisible();
        await page.locator('[data-action="cat-filter"][data-k="level"][data-v="advanced"]').click();
        await expect(page.locator('.cat-tile').first()).toContainText('Advanced');
        await page.locator('.cat-filters [data-k="clear"]').click();
        await expect(page.locator('.cat-group')).toHaveCount(8);
        await page.goto('/index.html#home');
        await page.locator('.hero-actions .btn').first().click();
        await expect(page).toHaveURL(/#course-python$/);
        await page.locator('.hero-actions .btn').first().click();
        await expect(page).toHaveURL(/#m-python-first-programs$/);
        await page.locator('.tab[data-tab="examples"]').click();
        await page.locator('[data-action="try-it"]').click();
        await expect(page).toHaveURL(/#m-python-first-programs$/);
        await expect(page.locator('#example-run')).toBeVisible();
    });

    test('web examples run a fresh live preview in place', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-web-javascript');
        await page.locator('.tab[data-tab="examples"]').click();
        await page.locator('.chips .chip').nth(3).click();
        const preview = page.frameLocator('iframe.web-preview');
        await expect(preview.locator('#counter')).toHaveText('Clicked 2 times');
        await preview.locator('#counter').click();
        await expect(preview.locator('#counter')).toHaveText('Clicked 3 times');
        await page.locator('[data-action="try-it"]').click();
        await expect(page).toHaveURL(/#m-/);
        await expect(page.frameLocator('#example-frame').locator('#counter')).toHaveText('Clicked 2 times');
    });

    test('JavaScript Try it waits for timers and promises, keeps use strict, and later modules grade challenges', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-js-async');
        await page.locator('.tab[data-tab="examples"]').click();
        await page.locator('.chips .chip').nth(1).click();
        await page.locator('[data-action="try-it"]').click();
        await expect(page).toHaveURL(/#m-/);
        await expect(page.locator('#example-out')).toContainText('11 task: 60 ms timer');
        await expect(page.locator('#example-out')).toContainText('8 microtask queued inside task 7\n9 task: third timer');
        await page.goto('/index.html#m-js-objects-prototypes');
        await page.locator('.tab[data-tab="examples"]').click();
        await page.locator('.chips .chip').nth(4).click();
        await page.locator('[data-action="try-it"]').click();
        await expect(page.locator('#example-out')).toContainText('1 default : undefined');
        await page.goto('/index.html#m-js-functional-patterns');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('#ch-code-1').fill("function curry(fn) {\n  return function curried(...args) {\n    return args.length >= fn.length ? fn(...args) : (...more) => curried(...args, ...more);\n  };\n}\n");
        await page.locator('[data-action="ch-run"][data-i="1"]').click();
        await expect(page.locator('#ch-res-1 .ch-status.ok')).toBeVisible();
    });

    test('later web modules grade container-query CSS and JavaScript challenges in the page', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-web-responsive-layout');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('[data-action="ch-run"][data-i="3"]').click();
        await expect(page.locator('#ch-res-3')).toBeVisible();
        await expect(page.locator('#ch-res-3 .ch-status.ok')).toHaveCount(0);
        await page.locator('#ch-code-3').fill("<!doctype html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"utf-8\">\n  <title>My page</title>\n  <style>\n    .slot { width: 500px; container-type: inline-size; }\n    @container (min-width: 400px) {\n      .card { display: flex; gap: 12px; }\n    }\n  </style>\n</head>\n<body>\n  <div class=\"slot\">\n    <div class=\"card\"><div class=\"thumb\">Photo</div><p>Lentil soup, 25 min</p></div>\n  </div>\n</body>\n</html>\n");
        await page.locator('[data-action="ch-run"][data-i="3"]').click();
        await expect(page.locator('#ch-res-3 .ch-status.ok')).toBeVisible();
        await page.goto('/index.html#m-web-dom-events');
        await page.locator('.tab[data-tab="challenges"]').click();
        await page.locator('#ch-code-4').fill("function buildQuery(params) {\n  const parts = Object.entries(params)\n    .filter(([, v]) => v !== '' && v !== null && v !== undefined)\n    .map(([k, v]) => encodeURIComponent(k) + '=' + encodeURIComponent(v));\n  return parts.length ? '?' + parts.join('&') : '';\n}\n");
        await page.locator('[data-action="ch-run"][data-i="4"]').click();
        await expect(page.locator('#ch-res-4 .ch-status.ok')).toBeVisible();
    });

    test('later SQL modules grade window-function challenges and keep running after an error in Try it', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-sql-window-functions');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('#ch-code-4').fill("SELECT rep, month, amount FROM sales WHERE amount = (SELECT MAX(amount) FROM sales);");
        await page.locator('[data-action="ch-run"][data-i="4"]').click();
        await expect(page.locator('#ch-res-4 .ch-status.err')).toBeVisible();
        await page.locator('#ch-code-4').fill("WITH r AS (\n  SELECT rep, month, amount, ROW_NUMBER() OVER (PARTITION BY rep ORDER BY amount DESC, month) AS rn FROM sales\n)\nSELECT rep, month, amount FROM r WHERE rn = 1 ORDER BY rep;");
        await page.locator('[data-action="ch-run"][data-i="4"]').click();
        await expect(page.locator('#ch-res-4 .ch-status.ok')).toBeVisible();
        await page.goto('/index.html#m-sql-modifying-data');
        await page.locator('.tab[data-tab="examples"]').click();
        await page.locator('.chips .chip').nth(5).click();
        await page.locator('[data-action="try-it"]').click();
        await expect(page).toHaveURL(/#m-/);
        await expect(page.locator('#example-out .err')).toHaveText('Error: CHECK constraint failed: balance >= 0');
        await expect(page.locator('#example-out')).toContainText('sqlite> ROLLBACK TO bonus;');
        await expect(page.locator('#example-out')).toContainText('| Ana  | 60      |');
    });

    test('later How Computers Work modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-hcw-cpu-memory');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').first().click();
        await expect(page.locator('details.check .check-answer').first()).toContainText('exactly what memory means');
        await page.goto('/index.html#course-how-computers-work');
        await page.locator('.course-links a[href="#sheet-how-computers-work"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Cybersecurity modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-sec-identity-access');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').first().click();
        await expect(page.locator('details.check .check-answer').first()).toContainText('403 Forbidden');
        await page.goto('/index.html#course-cybersecurity');
        await page.locator('.course-links a[href="#sheet-cybersecurity"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later AI Fundamentals modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-ai-search-games');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').first().click();
        await expect(page.locator('details.check .check-answer').first()).toContainText('BFS explores in rings');
        await page.goto('/index.html#course-ai');
        await page.locator('.course-links a[href="#sheet-ai"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('Computer Networks modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-net-routing');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').first().click();
        await expect(page.locator('details.check .check-answer').first()).toContainText('X computes min(2 + 6, 7 + 0)');
        await page.goto('/index.html#m-net-basics');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').first().click();
        await expect(page.locator('details.check .check-answer').first()).toContainText('Packet switching lets many conversations');
        await page.goto('/index.html#course-networks');
        await page.locator('.course-links a[href="#sheet-networks"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Distributed Systems modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-ds-fault-tolerance');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('pure function of the seed');
        await page.goto('/index.html#m-ds-consensus');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('every leader already has all committed entries');
        await page.goto('/index.html#course-distributed-systems');
        await page.locator('.course-links a[href="#sheet-distributed-systems"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Statistics modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-st-regression');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('from about 36% to about 58%');
        await page.goto('/index.html#m-st-testing');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('two-sided at 10%');
        await page.goto('/index.html#course-statistics');
        await page.locator('.course-links a[href="#sheet-statistics"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Database Systems modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-dbs-concurrency-control');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('pivot of the dangerous structure');
        await page.goto('/index.html#m-dbs-query');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('bitmap scans');
        await page.goto('/index.html#course-database-systems');
        await page.locator('.course-links a[href="#sheet-database-systems"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Cryptography modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-cry-elliptic-curves');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('Clearing the low three bits');
        await page.goto('/index.html#m-cry-integrity');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('HKDF-Expand with distinct labels');
        await page.goto('/index.html#course-cryptography');
        await page.locator('.course-links a[href="#sheet-cryptography"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Parallel & Concurrent Programming modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-par-memory-models');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('Hazard pointers make each reader publish');
        await page.goto('/index.html#m-par-shared-memory');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('test-and-test-and-set');
        await page.goto('/index.html#course-parallel-programming');
        await page.locator('.course-links a[href="#sheet-parallel-programming"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Numerical Computing modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-nc-iterative-solvers');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('which IC(0) captures and Jacobi cannot');
        await page.goto('/index.html#m-nc-linear');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('about n³/3 multiplications');
        await page.goto('/index.html#course-numerical-computing');
        await page.locator('.course-links a[href="#sheet-numerical-computing"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Linear Algebra modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-la-orthogonality');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('16 - 6 = 10 digits');
        await page.goto('/index.html#m-la-systems');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('at most as many pivots as equations');
        await page.goto('/index.html#course-linear-algebra');
        await page.locator('.course-links a[href="#sheet-linear-algebra"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Digital Logic modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-dl-timing-memory');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('60 of 64');
        await page.goto('/index.html#m-dl-sequential');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('1010, 1101, 0110');
        await page.goto('/index.html#course-digital-logic');
        await page.locator('.course-links a[href="#sheet-digital-logic"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Object-Oriented Design modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-ood-testable-design');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('a permission contract');
        await page.goto('/index.html#m-ood-patterns');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('a builder for a two-field class');
        await page.goto('/index.html#course-oop-design');
        await page.locator('.course-links a[href="#sheet-oop-design"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Programming Languages modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-pl-semantics-control');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('Dijkstra insertion barrier');
        await page.goto('/index.html#m-pl-types');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('reified generics');
        await page.goto('/index.html#course-programming-languages');
        await page.locator('.course-links a[href="#sheet-programming-languages"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Calculus modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-calc-multivariable');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('about 1 000 000');
        await page.goto('/index.html#m-calc-integrals');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('|-0.5| + |2| = 2.5');
        await page.goto('/index.html#course-calculus');
        await page.locator('.course-links a[href="#sheet-calculus"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Natural Language Processing modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-nlp-sequence-labeling');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('wrong boundary');
        await page.goto('/index.html#m-nlp-classic');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('Markov property');
        await page.goto('/index.html#course-nlp');
        await page.locator('.course-links a[href="#sheet-nlp"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Deep Learning modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-dl-sequence-models');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('free-running generation');
        await page.goto('/index.html#m-dl-architectures');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('they never co-occur');
        await page.goto('/index.html#course-deep-learning');
        await page.locator('.course-links a[href="#sheet-deep-learning"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Machine Learning modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-ml-unsupervised');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('probability of belonging to each component');
        await page.goto('/index.html#m-ml-classification');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('85% of the time');
        await page.goto('/index.html#course-machine-learning');
        await page.locator('.course-links a[href="#sheet-machine-learning"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Software Engineering modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-se-architecture');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('0.999^5 is about 0.995');
        await page.goto('/index.html#m-se-design');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('genuine is-a relationship');
        await page.goto('/index.html#course-software-engineering');
        await page.locator('.course-links a[href="#sheet-software-engineering"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Theory of Computation modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-toc-turing-reductions');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('computation histories');
        await page.goto('/index.html#m-toc-automata');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.goto('/index.html#course-theory');
        await page.locator('.course-links a[href="#sheet-theory"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Compilers modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-cmp-backend-runtime');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('write barrier');
        await page.goto('/index.html#m-cmp-parsing');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.goto('/index.html#course-compilers');
        await page.locator('.course-links a[href="#sheet-compilers"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Operating Systems modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-os-io-security-virtualization');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('add a guest mode');
        await page.goto('/index.html#m-os-scheduling');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.goto('/index.html#course-os');
        await page.locator('.course-links a[href="#sheet-os"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Computer Architecture modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-arch-parallel-gpus');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('21 load-use stalls');
        await page.goto('/index.html#m-arch-datapath');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.goto('/index.html#course-architecture');
        await page.locator('.course-links a[href="#sheet-architecture"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Building Games with Godot modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-godot-architecture');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('one frame in a hundred');
        await page.goto('/index.html#m-godot-basics');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.goto('/index.html#course-game-engines');
        await page.locator('.course-links a[href="#sheet-game-engines"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Math and Physics for Games modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-gm-rigid-bodies');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('A static body cannot pass motion');
        await page.goto('/index.html#m-gm-physics');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.goto('/index.html#course-game-math');
        await page.locator('.course-links a[href="#sheet-game-math"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later AI for Games modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-gai-characters');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('stranded in 270 of 500 runs');
        await page.goto('/index.html#m-gai-decisions');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.goto('/index.html#course-game-ai');
        await page.locator('.course-links a[href="#sheet-game-ai"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Assembly modules have six challenges, answered self-checks and a 10-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-assembly-bits-multiword');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('rdx - rdx - CF');
        await page.goto('/index.html#m-assembly-registers-memory');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.goto('/index.html#course-assembly');
        await page.locator('.course-links a[href="#sheet-assembly"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(10);
    });

    test('later Information Retrieval modules have six challenges, answered self-checks and a 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-ir-index-engineering');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('0.99^100');
        await page.goto('/index.html#m-ir-indexing');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.goto('/index.html#course-information-retrieval');
        await page.locator('.course-links a[href="#sheet-information-retrieval"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Multiplayer modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-mp-large-worlds');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('17 seconds after the last save');
        await page.goto('/index.html#m-mp-lag');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.goto('/index.html#course-multiplayer-games');
        await page.locator('.course-links a[href="#sheet-multiplayer-games"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Game Development modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-gd-audio-ui-polish');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('Players feel the slow frames');
        await page.goto('/index.html#m-gd-loop');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.goto('/index.html#course-game-dev');
        await page.locator('.course-links a[href="#sheet-game-dev"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Mobile App Development modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-mob-platform-features');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('custom scheme does nothing');
        await page.goto('/index.html#m-mob-foundations');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.goto('/index.html#course-mobile-dev');
        await page.locator('.course-links a[href="#sheet-mobile-dev"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Game Design modules have six paper challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-gdes-systems-economy');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('6.5');
        await page.goto('/index.html#m-gdes-testing');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(7);
        await page.goto('/index.html#course-game-design');
        await page.locator('.course-links a[href="#sheet-game-design"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Capstone modules have six challenges, answered self-checks, a project and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-cap-quality-evaluation');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('54%');
        await page.goto('/index.html#m-cap-planning');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.goto('/index.html#project-cap-control-room');
        await expect(page.locator('main h1').first()).toContainText('control room');
        await page.goto('/index.html#course-capstone');
        await page.locator('.course-links a[href="#sheet-capstone"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Computer Vision modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-cv-detection-segmentation');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('McNemar');
        await page.goto('/index.html#m-cv-images');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.goto('/index.html#course-computer-vision');
        await page.locator('.course-links a[href="#sheet-computer-vision"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Computer Graphics modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-cg-curves-animation');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('dual quaternion skinning');
        await page.goto('/index.html#m-cg-raster');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.goto('/index.html#course-computer-graphics');
        await page.locator('.course-links a[href="#sheet-computer-graphics"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Cloud Computing modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-cl-cost-reliability');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('raise instance quotas');
        await page.goto('/index.html#m-cl-scaling');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.goto('/index.html#course-cloud-computing');
        await page.locator('.course-links a[href="#sheet-cloud-computing"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Docker modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-dk-kubernetes-intro');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('put dependency checks in the readiness probe');
        await page.goto('/index.html#m-dk-compose');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.goto('/index.html#course-docker');
        await page.locator('.course-links a[href="#sheet-docker"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('Backend modules run async examples in Try it, grade six challenges and have an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-be-caching-queues');
        await page.locator('.tab[data-tab="examples"]').click();
        await page.locator('.chips .chip').nth(1).click();
        await page.locator('[data-action="try-it"]').click();
        await expect(page).toHaveURL(/#m-/);
        await expect(page.locator('#example-out')).toContainText('with single-flight: 1 query, shared by 5 callers');
        await page.goto('/index.html#m-be-testing-observability');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('#ch-code-5').fill("function canaryDecision(stable, canary, { minRequests, maxExtraErrorRate }) {\n  if (canary.total < minRequests) return 'wait';\n  const rate = (x) => (x.total ? x.errors / x.total : 0);\n  return rate(canary) > rate(stable) + maxExtraErrorRate ? 'rollback' : 'promote';\n}\n");
        await page.locator('[data-action="ch-run"][data-i="5"]').click();
        await expect(page.locator('#ch-res-5 .ch-status.ok')).toBeVisible();
        await page.goto('/index.html#m-be-http');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').last().click();
        await expect(page.locator('details.check .check-answer').last()).toContainText('only rejects when no HTTP response arrives');
        await page.goto('/index.html#course-backend');
        await page.locator('.course-links a[href="#sheet-backend"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Discrete Math modules grade paper answers, answer self-checks and have a 12-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-discrete-recurrences');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('#ch-ans-0').fill('54');
        await page.locator('.challenge').first().locator('[data-action="ch-run"]').click();
        await expect(page.locator('.challenge').first().locator('.ch-status.err')).toBeVisible();
        await page.locator('#ch-ans-0').fill('55');
        await page.locator('.challenge').first().locator('[data-action="ch-run"]').click();
        await expect(page.locator('.challenge').first().locator('.ch-status.ok')).toBeVisible();
        await page.goto('/index.html#m-discrete-predicate-logic');
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').first().click();
        await expect(page.locator('details.check .check-answer').first()).toContainText('for each x take y = x + 1');
        await page.goto('/index.html#course-discrete');
        await page.locator('.course-links a[href="#sheet-discrete"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(12);
    });

    test('later Formal Methods modules grade paper answers, answer self-checks and have an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-fm-automated-reasoning');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('#ch-ans-1').fill('f(a)');
        await page.locator('.challenge').nth(1).locator('[data-action="ch-run"]').click();
        await expect(page.locator('.challenge').nth(1).locator('.ch-status.err')).toBeVisible();
        await page.locator('#ch-ans-1').fill('g( f(a) )');
        await page.locator('.challenge').nth(1).locator('[data-action="ch-run"]').click();
        await expect(page.locator('.challenge').nth(1).locator('.ch-status.ok')).toBeVisible();
        await page.goto('/index.html#m-fm-temporal-concurrency');
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.goto('/index.html#course-formal-methods');
        await page.locator('.course-links a[href="#sheet-formal-methods"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Robotics modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-rob-localisation-mapping');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').nth(1).click();
        await expect(page.locator('details.check .check-answer').nth(1)).toContainText('It is overconfident');
        await page.goto('/index.html#m-rob-kinematics');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.goto('/index.html#course-robotics');
        await page.locator('.course-links a[href="#sheet-robotics"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('later Quantum Computing modules have six challenges, answered self-checks and an 8-module cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-qc-fault-tolerance');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await page.locator('details.check summary').nth(1).click();
        await expect(page.locator('details.check .check-answer').nth(1)).toContainText('The syndrome is 0010');
        await page.goto('/index.html#m-qc-qubits');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.goto('/index.html#course-quantum-computing');
        await page.locator('.course-links a[href="#sheet-quantum-computing"]').click();
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
    });

    test('quizzes and flashcards are separate pages and remember known cards', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#practice');
        await expect(page.locator('a.hub-card')).toHaveCount(4);
        await page.locator('a.hub-card[href="#flashcards"]').click();
        await expect(page).toHaveURL(/#flashcards$/);
        await expect(page.locator('.deck-known')).toContainText('0 of');
        await page.keyboard.press('ArrowRight');
        await expect(page.locator('.deck-known')).toContainText('1 of');
        await page.reload();
        await expect(page.locator('.deck-known')).toContainText('1 of');
        await page.locator('.nav-item[href="#quizzes"]').click();
        await expect(page).toHaveURL(/#quizzes$/);
        await page.locator('.board-row').nth(2).click();
        await expect(page.locator('.board-row.active')).toHaveCount(1);
        await page.locator('.option').first().click();
        await expect(page.locator('.feedback')).toBeVisible();
    });

    test('module pages show a loading state while their lessons download', async ({ page }) => {
        await mockApi(page);
        await page.route('**/data/lessons/m-sql-joins.json*', async (route) => { await new Promise((r) => setTimeout(r, 800)); await route.continue(); });
        await page.goto('/index.html#m-sql-joins');
        await expect(page.locator('#main .loading')).toBeVisible();
        await expect(page.locator('#main h1')).toHaveText('Combining Tables');
    });

    test('flashcards you know come back for review when they are due', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#flashcards');
        await page.locator('#flash-module').selectOption('python-first-programs');
        await page.locator('[data-action="flash-next"]').click();
        await page.locator('[data-action="flash-again"]').click();
        // Pretend two days went by.
        await page.evaluate(() => { const k = Object.keys(localStorage).find((x) => x.endsWith('cardBox')); const v = JSON.parse(localStorage.getItem(k)); Object.values(v).forEach((c) => { c.due -= 2; }); localStorage.setItem(k, JSON.stringify(v)); });
        await page.goto('/index.html#home');
        await page.reload();
        await expect(page.locator('.due-home')).toContainText('2 cards to review');
        await page.locator('.due-home [data-action="go-flash"]').click();
        await expect(page.locator('#flash-module')).toHaveValue('due');
        await page.locator('[data-action="flash-next"]').click();
        await page.locator('[data-action="flash-next"]').click();
        await expect(page.locator('.due-empty')).toContainText('Review done for today');
    });

    test('finishing a course unlocks a printable certificate', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#course-git');
        await expect(page.locator('.cert-card')).toContainText('0 / 4 quizzes passed');
        await page.evaluate(() => {
            localStorage.setItem('atlas-done', JSON.stringify(['git-basics-workflow', 'git-branching-merging', 'git-history-undo', 'git-collaboration']));
            localStorage.setItem('atlas-quizBest', JSON.stringify({ 'git-basics-workflow': 0.8, 'git-branching-merging': 0.4, 'git-history-undo': 0.9, 'git-collaboration': 0.9 }));
        });
        await page.reload();
        await expect(page.locator('.cert-card')).toContainText('3 / 4 quizzes passed');
        await page.evaluate(() => localStorage.setItem('atlas-quizBest', JSON.stringify({ 'git-basics-workflow': 0.8, 'git-branching-merging': 1, 'git-history-undo': 0.9, 'git-collaboration': 0.9 })));
        await page.reload();
        await page.locator('.cert-card a').click();
        await expect(page).toHaveURL(/#cert-git$/);
        await page.locator('#cert-name').fill('Ana Ruiz');
        await expect(page.locator('.certificate')).toContainText('Ana Ruiz');
        await expect(page.locator('.certificate')).toContainText('90% average quiz score');
    });

    test('timed quizzes count running out of time as a miss', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#quizzes');
        await page.locator('[data-action="quiz-timed"]').click();
        await expect(page.locator('#q-timer')).toBeVisible();
        await page.evaluate(() => { state.quiz.deadline = Date.now() + 200; });
        await expect(page.locator('.feedback')).toContainText('Time’s up');
        await page.locator('[data-action="quiz-next"]').click();
        await expect(page.locator('#q-timer b')).toHaveText(/^(29|30)$/);
    });

    test('a shared playground link opens the same code', async ({ page }) => {
        await mockApi(page);
        const code = 'name = "José 🎉"\nprint(name)\n';
        const enc = Buffer.from(code, 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        await page.goto('/index.html#code/python/' + enc);
        await expect(page).toHaveURL(/#playground$/);
        await expect(page.locator('#pg-code')).toHaveValue(code);
        await expect(page.locator('[data-action="pg-lang"][aria-pressed="true"]')).toHaveText('Python');
    });

    test('command-line challenges run in the practice terminal', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-cli-files-folders');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('[data-shell-setup="1"]')).toContainText('junk.tmp');
        await page.locator('#ch-code-1').fill('cd downloads\nmkdir texts\nmv *.txt texts/');
        await page.locator('[data-action="ch-run"][data-i="1"]').click();
        await expect(page.locator('#ch-res-1')).toContainText('should not be there');
        await page.locator('#ch-code-1').fill('cd downloads\nmkdir texts\nmv *.txt texts/\nrm -r old');
        await page.locator('[data-action="ch-run"][data-i="1"]').click();
        await expect(page.locator('#ch-res-1 .ch-status.ok')).toBeVisible();
        await expect(page.locator('#ch-1')).toHaveClass(/solved/);
    });

    test('later command-line modules grade sed pipelines and here-document scripts', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-cli-text-power');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('#ch-code-0').fill("sed 's/colour/color/' essay.txt > essay-us.txt");
        await page.locator('[data-action="ch-run"][data-i="0"]').click();
        await expect(page.locator('#ch-res-0')).toBeVisible();
        await expect(page.locator('#ch-res-0 .ch-status.ok')).toHaveCount(0);
        await page.locator('#ch-code-0').fill("sed 's/colour/color/g' essay.txt > essay-us.txt");
        await page.locator('[data-action="ch-run"][data-i="0"]').click();
        await expect(page.locator('#ch-res-0 .ch-status.ok')).toBeVisible();
        await page.goto('/index.html#m-cli-scripting-projects');
        await page.locator('.tab[data-tab="challenges"]').click();
        await page.locator('#ch-code-5').fill("cat > backup.sh <<'EOF'\n#!/bin/bash\ndest=${1:-backup}\nmkdir -p \"$dest\"\ncp *.txt \"$dest/\"\necho \"copied $(ls \"$dest\" | wc -l) files to $dest\" >> backup.log\nEOF\nchmod +x backup.sh\n./backup.sh\n./backup.sh saved");
        await page.locator('[data-action="ch-run"][data-i="5"]').click();
        await expect(page.locator('#ch-res-5 .ch-status.ok')).toBeVisible();
    });

    test('git challenges grade the repository state', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-git-basics-workflow');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('[data-shell-setup="1"]')).toContainText('Git repository on branch main');
        await page.locator('#ch-code-1').fill('cd project\ngit add .\ngit commit -m "Update README"');
        await page.locator('[data-action="ch-run"][data-i="1"]').click();
        await expect(page.locator('#ch-res-1')).toContainText('Files committed on main');
        await page.locator('#ch-code-1').fill('cd project\ngit add README.md\ngit commit -m "Update README"');
        await page.locator('[data-action="ch-run"][data-i="1"]').click();
        await expect(page.locator('#ch-res-1 .ch-status.ok')).toBeVisible();
    });

    test('each course has a printable cheat sheet', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#course-sql');
        await page.locator('.course-links a[href="#sheet-sql"]').click();
        await expect(page.locator('#main h1')).toHaveText('SQL & Databases: cheat sheet');
        await expect(page.locator('.sheet-mod')).toHaveCount(8);
        await expect(page.locator('.sheet-mod').first()).toContainText('Key takeaways');
    });

    test('java predict-the-output challenges check the typed answer', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-control-flow');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('#ch-2 .ch-program')).toContainText('switch (day)');
        await page.locator('#ch-code-2').fill('Tue');
        await page.locator('[data-action="ch-run"][data-i="2"]').click();
        await expect(page.locator('#ch-res-2')).toContainText('You wrote 1 line; the program prints 2.');
        await page.locator('#ch-code-2').fill('Tue\nWed  \n');
        await page.locator('[data-action="ch-run"][data-i="2"]').click();
        await expect(page.locator('#ch-2')).toHaveClass(/solved/);
    });

    test('a quiz can be retried with only the missed questions', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#quizzes');
        await expect(page.locator('.option').first()).toBeVisible();
        const count = await page.evaluate(() => roundItems(state.quiz).length);
        for (let i = 0; i < count; i += 1) {
            const right = await page.evaluate(() => roundItems(state.quiz)[state.quiz.i].correct);
            await page.locator('.option').nth(i < count - 2 ? right : (right + 1) % 4).click();
            await page.locator('[data-action="quiz-next"]').click();
        }
        await expect(page.locator('[data-action="quiz-missed"]')).toHaveText('Retry the 2 I missed');
        await page.locator('[data-action="quiz-missed"]').click();
        await expect(page.locator('.quiz-top')).toContainText('Question 1 of 2');
    });

    test('progress can be backed up to a file and restored', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-python-first-programs');
        await page.locator('[data-action="toggle-done"]').click();
        await page.locator('.side-foot [data-action="backup"]').click();
        const [download] = await Promise.all([page.waitForEvent('download'), page.locator('[data-action="backup-download"]').click()]);
        const file = await download.path();
        await page.evaluate(() => { localStorage.clear(); });
        await page.reload();
        await page.locator('.side-foot [data-action="backup"]').click();
        const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.locator('[data-action="backup-restore"]').click()]);
        await chooser.setFiles(file);
        await expect(page.locator('#backup-msg')).toContainText('Restored. 1 new');
    });

    test('a whole course can be reviewed as one quiz', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#course-sql');
        await page.locator('[data-action="go-quiz"][data-id="course:sql"]').click();
        await expect(page.locator('.quiz-top')).toContainText('SQL & Databases: whole course');
        await expect(page.locator('.quiz-top')).toContainText('of 15');
        await expect(page.locator('.q-from')).toContainText('SQL & Databases');
    });

    test('a module page downloads only its own lesson file', async ({ page }) => {
        await mockApi(page);
        const lessons = [];
        page.on('request', (r) => { const u = r.url(); if (u.includes('/data/lessons/')) lessons.push(u.split('/').pop().split('?')[0]); });
        await page.goto('/index.html#m-oop-basics');
        await expect(page.locator('#main h1')).toHaveText('Object-Oriented Programming');
        await page.locator('.tab[data-tab="quiz"]').click();
        await expect(page.locator('.quiz')).toBeVisible();
        expect(lessons).toContain('m-oop-basics.json');
        expect(lessons).not.toContain('java.json');
    });

    test('notes written in a lesson show up on the Notes page', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-python-functions');
        await page.locator('#mod-note').fill('return ends the function');
        await expect(page.locator('#mod-note-status')).toContainText('Saved');
        await page.goto('/index.html#notes');
        await page.locator('[data-action="note-pick"][data-id="python-functions"]').click();
        await expect(page.locator('#note-text')).toHaveValue('return ends the function');
    });

    test('self-check questions open to a written answer', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-python-first-programs');
        await page.locator('.tab[data-tab="practice"]').click();
        await expect(page.locator('details.check')).toHaveCount(4);
        await expect(page.locator('.check-lead')).toBeVisible();
        await page.locator('details.check summary').first().click();
        await expect(page.locator('details.check .check-answer').first()).toContainText('3.5 3 1');
    });

    test('guess first hides example output until revealed', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-java-basics');
        await page.locator('.tab[data-tab="examples"]').click();
        await page.locator('.predict-toggle input').check();
        await expect(page.locator('.output .veil')).toBeVisible();
        await page.locator('[data-action="reveal-output"]').click();
        await expect(page.locator('.output pre')).toBeVisible();
    });

    test('mixed review quizzes across completed modules', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-python-first-programs');
        await page.locator('[data-action="toggle-done"]').click();
        await page.goto('/index.html#quizzes');
        await page.locator('#quiz-module').selectOption('mix');
        await expect(page.locator('.q-from')).toContainText('Your First Python Programs');
        const count = await page.evaluate(() => roundItems(state.quiz).length);
        for (let i = 0; i < count; i += 1) {
            await page.locator('.option').first().click();
            await page.locator('[data-action="quiz-next"]').click();
        }
        await expect(page.locator('.score')).toContainText(`/${count}`);
    });

    test('python modules have challenges with an editor that keeps drafts', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-python-collections');
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('.challenge')).toHaveCount(6);
        await page.locator('#ch-code-0').fill('def word_counts(text):\n    return {}\n');
        await page.reload();
        await page.locator('.tab[data-tab="challenges"]').click();
        await expect(page.locator('#ch-code-0')).toHaveValue(/return \{\}/);
        await page.locator('[data-action="ch-reset"][data-i="0"]').click();
        await expect(page.locator('#ch-code-0')).toHaveValue(/counts = \{\}/);
    });

    test('links from the generated pages open the right module', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html?route=%2Fjava&module=collections-framework');
        await expect(page).toHaveURL(/#m-collections-framework$/);
        await expect(page.locator('#main h1')).toHaveText('Java Collections Framework');
    });

    test('every Java example has a video link under it', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-generics');
        await page.locator('.tab[data-tab="examples"]').click();
        const chips = page.locator('.chips .chip');
        const count = await chips.count();
        for (let i = 1; i < count; i += 1) {
            await chips.nth(i).click();
            await expect(page.locator('.watch a.vid')).toHaveAttribute('href', /youtube\.com/);
        }
    });

    test('Git examples are terminal sessions with a video for every topic', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#m-git-basics-workflow');
        await page.locator('.tab[data-tab="examples"]').click();
        await expect(page.locator('.code-bar .lang[data-code-lang]')).toHaveText(['Terminal']);
        const chips = page.locator('.chips .chip');
        const count = await chips.count();
        expect(count).toBe(8);
        for (let i = 1; i < count; i += 1) {
            await chips.nth(i).click();
            await expect(page.locator('pre.term')).toContainText('$ git ');
            await expect(page.locator('.watch a.vid')).toHaveAttribute('href', /youtube\.com\/watch/);
        }
    });

    test('sidebar keeps courses collapsed and opens the one you are in', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html#home');
        await expect(page.locator('#sidebar .side-course.open')).toHaveCount(0);
        await page.goto('/index.html#m-generics');
        await expect(page.locator('#sidebar .side-course.open .cs-txt b')).toHaveText(['Java']);
        await expect(page.locator('#sidebar .side-unit[open] .un')).toHaveText(['2. Object-Oriented Java']);
        await page.locator('#sidebar .side-toggle[data-v="git"]').click();
        await page.goto('/index.html#practice');
        await expect(page.locator('#sidebar .side-course.open .cs-txt b')).toHaveText(['Git']);
    });

    test('search finds a module and opens it', async ({ page }) => {
        await mockApi(page);
        await page.goto('/index.html');
        await page.locator('#search-input').fill('jdbc');
        await page.locator('#search-results .result[href^="#m-"]').first().click();
        await expect(page).toHaveURL(/#m-jdbc-basics$/);
    });
});
