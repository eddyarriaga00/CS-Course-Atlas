#!/usr/bin/env node
/*
 * Compiles and runs every course code example and checks its output.
 *
 * Data: js/course-examples.js (window.COURSE_EXAMPLES) or a JSON file with the
 * same `modules` shape. For each module: `main` and every entry of `sets` has
 * `code` (java/cpp/python/javascript, c for the C track and, for the assembly track, assembly)
 * and `output` (expected stdout per language, recorded with --write). The Git track uses
 * `bash` instead: a terminal session run with real git in an empty folder, recorded as a
 * transcript ("$ command" then its output).
 *
 * Usage:
 *   node scripts/run_course_examples.js                 # verify js/course-examples.js
 *   node scripts/run_course_examples.js --file x.json   # verify a JSON batch
 *   node scripts/run_course_examples.js --module heaps  # only some modules (repeatable)
 *   node scripts/run_course_examples.js --write         # record actual stdout as expected output
 *   node scripts/run_course_examples.js --jobs 8
 *
 * Checks: every program compiles, exits 0 within the timeout and prints something;
 * recorded outputs match; java/cpp/python/javascript print the same thing unless the
 * example sets `outputsMayDiffer` (e.g. hash iteration order).
 * Toolchain: java (17+), g++, gcc, python3, node, nasm + ld/gcc, bash + git, and Playwright's
 * Chromium for the html examples.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { spawnSync, spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const DEFAULT_DATA = path.join(ROOT, 'js', 'course-examples.js');
const RUNNABLE = ['java', 'cpp', 'c', 'python', 'javascript', 'assembly', 'bash', 'html', 'sql'];
const PARITY_LANGS = ['java', 'cpp', 'python', 'javascript'];
const TIMEOUT_MS = 30000;

function parseArgs(argv) {
    const args = { file: DEFAULT_DATA, modules: [], write: false, jobs: Math.max(2, Math.min(8, os.cpus().length)) };
    for (let i = 0; i < argv.length; i += 1) {
        const arg = argv[i];
        if (arg === '--file') args.file = path.resolve(argv[++i]);
        else if (arg === '--module') args.modules.push(argv[++i]);
        else if (arg === '--write') args.write = true;
        else if (arg === '--jobs') args.jobs = Number(argv[++i]) || args.jobs;
        else throw new Error(`Unknown argument: ${arg}`);
    }
    return args;
}

function loadData(file) {
    const text = fs.readFileSync(file, 'utf8');
    if (file.endsWith('.json')) return { kind: 'json', data: JSON.parse(text) };
    const sandbox = { window: {} };
    vm.runInNewContext(text, sandbox);
    if (!sandbox.window.COURSE_EXAMPLES) throw new Error(`${file} did not define window.COURSE_EXAMPLES`);
    return { kind: 'js', data: sandbox.window.COURSE_EXAMPLES, header: text.slice(0, text.indexOf('window.COURSE_EXAMPLES')) };
}

function saveData(file, loaded) {
    if (loaded.kind === 'json') {
        fs.writeFileSync(file, `${JSON.stringify(loaded.data, null, 2)}\n`);
    } else {
        fs.writeFileSync(file, `${loaded.header}window.COURSE_EXAMPLES = ${JSON.stringify(loaded.data, null, 2)};\n`);
    }
}

function normalizeOutput(text) {
    return String(text || '')
        .replace(/\r\n/g, '\n')
        .split('\n')
        // A bare \r (git's progress counters) overwrites the line, so keep what a terminal would show last.
        .map((line) => line.split('\r').filter((part) => part.trim()).pop() || '')
        .map((line) => line.replace(/\s+$/, ''))
        .join('\n')
        .replace(/\n+$/, '');
}

function run(command, args, options = {}) {
    return new Promise((resolve) => {
        const env = options.env ? { PATH: process.env.PATH, ...options.env } : { ...process.env, JAVA_TOOL_OPTIONS: '' };
        const child = spawn(command, args, { cwd: options.cwd, env });
        let stdout = '';
        let stderr = '';
        const timer = setTimeout(() => child.kill('SIGKILL'), TIMEOUT_MS);
        child.stdout.on('data', (chunk) => { stdout += chunk; if (stdout.length > 200000) child.kill('SIGKILL'); });
        child.stderr.on('data', (chunk) => { stderr += chunk; });
        child.on('close', (code, signal) => {
            clearTimeout(timer);
            resolve({ code, signal, stdout, stderr: stderr.replace(/^Picked up JAVA_TOOL_OPTIONS.*\n?/gm, '') });
        });
        child.on('error', (error) => { clearTimeout(timer); resolve({ code: -1, stdout, stderr: String(error) }); });
    });
}

async function runProgram(language, source, workDir) {
    fs.mkdirSync(workDir, { recursive: true });
    if (language === 'java') {
        const className = (source.match(/public\s+(?:final\s+)?class\s+(\w+)/) || source.match(/^\s*class\s+(\w+)/m) || [])[1] || 'Main';
        const file = path.join(workDir, `${className}.java`);
        fs.writeFileSync(file, source);
        return run('java', ['-Xss8m', file], { cwd: workDir });
    }
    if (language === 'cpp') {
        const file = path.join(workDir, 'main.cpp');
        const binary = path.join(workDir, 'main');
        fs.writeFileSync(file, source);
        // C++20: the same standard as the browser Playground (clang/WASM) and verify_challenges.js.
        const compiled = await run('g++', ['-std=c++20', '-O1', '-Wall', '-o', binary, file], { cwd: workDir });
        if (compiled.code !== 0) return { ...compiled, phase: 'compile' };
        return run(binary, [], { cwd: workDir });
    }
    if (language === 'c') {
        // The C track: strict C17 with every warning treated as an error.
        const file = path.join(workDir, 'prog.c');
        const binary = path.join(workDir, 'prog');
        fs.writeFileSync(file, source);
        const compiled = await run('gcc', ['-std=c17', '-O0', '-Wall', '-Wextra', '-Werror', '-o', binary, file, '-lm'], { cwd: workDir });
        if (compiled.code !== 0) return { ...compiled, phase: 'compile' };
        return run(binary, [], { cwd: workDir });
    }
    if (language === 'python') {
        const file = path.join(workDir, 'main.py');
        fs.writeFileSync(file, source);
        return run('python3', [file], { cwd: workDir });
    }
    if (language === 'javascript') {
        const file = path.join(workDir, 'main.js');
        fs.writeFileSync(file, source);
        return run('node', [file], { cwd: workDir });
    }
    if (language === 'assembly') {
        const file = path.join(workDir, 'main.asm');
        const object = path.join(workDir, 'main.o');
        const binary = path.join(workDir, 'main');
        fs.writeFileSync(file, source);
        const assembled = await run('nasm', ['-f', 'elf64', '-o', object, file], { cwd: workDir });
        if (assembled.code !== 0) return { ...assembled, phase: 'assemble' };
        const usesLibc = /\bglobal\s+main\b/.test(source);
        const linked = usesLibc
            ? await run('gcc', ['-no-pie', '-o', binary, object], { cwd: workDir })
            : await run('ld', ['-o', binary, object], { cwd: workDir });
        if (linked.code !== 0) return { ...linked, phase: 'link' };
        return run(binary, [], { cwd: workDir });
    }
    if (language === 'sql') {
        // SQL course: a fresh in-memory SQLite database per example (Python's sqlite3 module),
        // printed like an sqlite3 session; see scripts/lib/run_sql.py.
        const file = path.join(workDir, 'main.sql');
        fs.writeFileSync(file, source);
        return run('python3', [path.join(__dirname, 'lib', 'run_sql.py'), file], { cwd: workDir });
    }
    if (language === 'html') {
        // Web pages (Web Basics course): rendered in headless Chromium; the recorded output is
        // the text the page shows once its scripts have run. A script error fails the example.
        const browser = await htmlBrowser();
        const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
        const errors = [];
        page.on('pageerror', (error) => errors.push(String(error.message || error)));
        try {
            await page.setContent(source, { waitUntil: 'load', timeout: TIMEOUT_MS });
            await page.waitForTimeout(150);
            const text = await page.evaluate(() => document.body.innerText);
            return errors.length ? { code: 1, stdout: text, stderr: errors.join('\n'), phase: 'page' } : { code: 0, stdout: text, stderr: '' };
        } catch (error) {
            return { code: 1, stdout: '', stderr: String(error.message || error), phase: 'page' };
        } finally {
            await page.close();
        }
    }
    if (language === 'bash') {
        // Terminal sessions (Git course): run in an empty folder with a throwaway HOME and a fixed
        // identity and clock, so commit hashes and output are the same on every machine.
        const home = path.join(workDir, 'home');
        fs.mkdirSync(home, { recursive: true });
        fs.writeFileSync(path.join(home, '.gitconfig'), GIT_CONFIG);
        // The session folder lives in HOME, and the temporary HOME path is shown as /home/ana, so
        // commands like pwd print the same path everywhere.
        const sessionDir = path.join(home, 'practice');
        fs.mkdirSync(sessionDir, { recursive: true });
        const file = path.join(workDir, 'session.sh');
        fs.writeFileSync(file, transcriptScript(source));
        const result = await run('bash', ['--noprofile', '--norc', file], { cwd: sessionDir, env: { HOME: home, USER: 'ana', PATH: process.env.PATH, GIT_CONFIG_NOSYSTEM: '1', ...FIXED_GIT_CLOCK, LANG: 'C', LC_ALL: 'C', TERM: 'dumb', TZ: 'UTC' } });
        // Bash reports errors from a script as "<script>: line N: ..."; show them the way an
        // interactive terminal does ("bash: ...").
        const stdout = String(result.stdout).split(`${file}: line `).map((part, i) => (i === 0 ? part : part.replace(/^\d+: /, 'bash: '))).join('');
        return { ...result, stdout: stdout.split(home).join('/home/ana') };
    }
    return { code: -1, stdout: '', stderr: `unsupported language ${language}` };
}

const GIT_CONFIG = `[user]
\tname = Ana Ruiz
\temail = ana@example.com
[init]
\tdefaultBranch = main
[advice]
\tdetachedHead = false
\tskippedCherryPicks = false
\tstatusHints = false
\tresolveConflict = false
\tmergeConflict = false
[color]
\tui = false
[core]
\tpager = cat
[pull]
\trebase = false
`;
const FIXED_GIT_CLOCK = {
    GIT_AUTHOR_DATE: '2026-01-05T10:00:00Z',
    GIT_COMMITTER_DATE: '2026-01-05T10:00:00Z'
};

// Turns a session script into one that prints each command (as typed, after "$ ") before running
// it, so the recorded output reads like a terminal. A block is one line, a line continued with a
// trailing backslash, or a command with a here-document. Comment and blank lines are not echoed.
function transcriptScript(source) {
    const lines = String(source).replace(/\r\n/g, '\n').split('\n');
    const out = ['exec 2>&1', 'umask 022'];
    for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        if (!line.trim() || /^\s*#/.test(line)) continue;
        const block = [line];
        const heredoc = line.match(/<<-?\s*['"]?(\w+)['"]?/);
        if (heredoc) {
            while (i + 1 < lines.length) { i += 1; block.push(lines[i]); if (lines[i].trim() === heredoc[1]) break; }
        } else {
            while (/\\$/.test(block[block.length - 1]) && i + 1 < lines.length) { i += 1; block.push(lines[i]); }
            // A loop, if or function spread over several lines is one command: keep adding lines
            // until Bash can parse the block.
            while (!parsesAsBash(block.join('\n')) && i + 1 < lines.length) { i += 1; block.push(lines[i]); }
        }
        // Continuation lines get the "> " prompt a terminal shows for them.
        const shown = block.map((text, index) => (index === 0 ? `$ ${text}` : `> ${text}`)).join('\n');
        // Echo the command without disturbing $? for the command that follows.
        out.push('__atlas_status=$?', `printf '%s\\n' ${shellQuote(shown)}`, '(exit $__atlas_status)', block.join('\n'));
    }
    return `${out.join('\n')}\n`;
}

// Git's "hint:" lines are advice whose wording changes between Git versions; leave them out of
// recorded sessions so the same session matches on any recent Git.
function dropGitHints(text) {
    return String(text).split('\n').filter((line) => !/^hint:/.test(line) && !/^\s*(?!origin\/)[\w.-]+\/HEAD -> /.test(line)).map(gitAsRecorded).join('\n');
}

// Sessions are recorded with Git 2.43, which the practice terminal also follows. Newer Git
// (2.47+) quotes the term in "first 'bad' commit", and fetching from an added remote also creates
// <remote>/HEAD (a clone's origin/HEAD exists in every version). Drop or map those so the recorded
// sessions match on CI's newer Git.
function gitAsRecorded(line) {
    return line
        .replace(/first 'bad' commit/, 'first bad commit')
        .replace(/, (?!origin\/)[\w.-]+\/HEAD(?=[,)])/g, '');
}

function firstDifference(expected, actual) {
    const a = expected.split('\n'), b = actual.split('\n');
    let i = 0;
    while (i < a.length && i < b.length && a[i] === b[i]) i += 1;
    return `  first difference at line ${i + 1}:\n    expected: ${a[i] === undefined ? '(end)' : JSON.stringify(a[i])}\n    actual:   ${b[i] === undefined ? '(end)' : JSON.stringify(b[i])}`;
}

let htmlBrowserPromise = null;
function htmlBrowser() {
    if (!htmlBrowserPromise) htmlBrowserPromise = require('@playwright/test').chromium.launch();
    return htmlBrowserPromise;
}

function parsesAsBash(text) {
    return spawnSync('bash', ['-n'], { input: `${text}\n` }).status === 0;
}

function shellQuote(text) {
    return `'${String(text).replace(/'/g, `'\\''`)}'`;
}

function collectJobs(data, selectedModules) {
    const jobs = [];
    for (const [moduleId, entry] of Object.entries(data.modules || {})) {
        if (selectedModules.length && !selectedModules.includes(moduleId)) continue;
        const examples = [];
        if (entry.main) examples.push({ label: `${moduleId} main`, example: entry.main });
        (entry.sets || []).forEach((set, index) => examples.push({ label: `${moduleId} set ${index + 1} (${set.topic})`, example: set }));
        for (const { label, example } of examples) {
            for (const language of RUNNABLE) {
                if (typeof example.code?.[language] === 'string' && example.code[language].trim()) {
                    jobs.push({ moduleId, label, example, language });
                }
            }
        }
    }
    return jobs;
}

async function main() {
    const args = parseArgs(process.argv.slice(2));
    for (const [tool, flag] of [['java', '-version'], ['g++', '--version'], ['gcc', '--version'], ['python3', '--version'], ['node', '--version'], ['nasm', '-v'], ['git', '--version']]) {
        if (spawnSync(tool, [flag]).status !== 0) {
            console.error(`Missing required tool: ${tool}`);
            process.exit(2);
        }
    }
    const loaded = loadData(args.file);
    const jobs = collectJobs(loaded.data, args.modules);
    const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'course-examples-'));
    const failures = [];
    let done = 0;
    let next = 0;

    async function worker(workerIndex) {
        while (next < jobs.length) {
            const job = jobs[next++];
            const workDir = path.join(tempRoot, `w${workerIndex}-${done}-${job.language}`);
            const result = await runProgram(job.language, job.example.code[job.language], workDir);
            fs.rmSync(workDir, { recursive: true, force: true });
            done += 1;
            const actual = normalizeOutput(job.language === 'bash' ? dropGitHints(result.stdout) : result.stdout);
            if (result.code !== 0 || result.signal) {
                failures.push(`${job.label} [${job.language}] ${result.phase || 'run'} failed (exit ${result.code}${result.signal ? `, ${result.signal}` : ''}):\n${String(result.stderr || result.stdout).trim().split('\n').slice(0, 12).join('\n')}`);
                continue;
            }
            if (!actual) {
                failures.push(`${job.label} [${job.language}] printed nothing`);
                continue;
            }
            job.example.output = job.example.output || {};
            if (args.write) {
                job.example.output[job.language] = actual;
            } else if (normalizeOutput(job.example.output[job.language]) !== actual) {
                failures.push(`${job.label} [${job.language}] output differs from recorded expected output (re-run with --write if the change is intended)\n${firstDifference(normalizeOutput(job.example.output[job.language]), actual)}`);
            }
            job.actual = actual;
        }
    }

    console.log(`Running ${jobs.length} programs with ${args.jobs} workers...`);
    await Promise.all(Array.from({ length: args.jobs }, (_, index) => worker(index)));
    fs.rmSync(tempRoot, { recursive: true, force: true });
    if (htmlBrowserPromise) await (await htmlBrowserPromise).close();

    // Cross-language parity: the four high-level languages should print the same lines.
    const byExample = new Map();
    for (const job of jobs) {
        if (!PARITY_LANGS.includes(job.language) || job.actual === undefined) continue;
        if (!byExample.has(job.example)) byExample.set(job.example, { label: job.label, outputs: {} });
        byExample.get(job.example).outputs[job.language] = job.actual;
    }
    for (const [example, info] of byExample) {
        if (example.outputsMayDiffer) continue;
        const distinct = new Set(Object.values(info.outputs));
        if (distinct.size > 1) {
            const langs = Object.entries(info.outputs).map(([lang, out]) => `  ${lang}: ${out.split('\n').slice(0, 3).join(' | ')}`).join('\n');
            failures.push(`${info.label}: languages print different output (set outputsMayDiffer with a reason if intentional)\n${langs}`);
        }
    }

    if (args.write && !failures.some((failure) => / failed | printed nothing/.test(failure))) {
        saveData(args.file, loaded);
        console.log(`Recorded outputs written to ${path.relative(process.cwd(), args.file)}`);
    }
    if (failures.length) {
        console.error(`\n${failures.length} problem(s):`);
        failures.forEach((failure) => console.error(`- ${failure}`));
        process.exit(1);
    }
    console.log(`All ${jobs.length} programs ran successfully${args.write ? '' : ' and matched their expected output'}.`);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
