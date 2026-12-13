/*
 * A small Bash-like shell over an in-memory filesystem, for the Command Line challenges.
 * It runs entirely in the page: nothing touches a real computer. scripts/verify_challenges.js
 * runs every challenge solution here AND in real Bash and requires the same files, permissions
 * and output, so what learners see matches a real terminal for these commands.
 *
 * Commands: pwd cd ls mkdir touch echo printf cat cp mv rm rmdir head tail wc sort (-rnuts -k)
 * uniq (-cdu) grep (-ivcnwEFoqrlhx --include) cut tr sed (s d p q = with addresses; -n -E -i)
 * find (-name -iname -type -maxdepth -mindepth -empty -size ! -o -exec -delete) xargs (-n -I)
 * tee basename dirname seq stat (-c) comm paste sleep chmod git, plus the builtins export unset
 * local read set (-e -u -o pipefail) shift exit return break continue source test [ : true false.
 * Shell: NAME=value (also before a command, for that command only), $VAR ${VAR} ${#VAR}
 * ${VAR:-x} ${VAR%x} ${VAR#x} ${VAR/x/y} ${VAR:1:2}, $1.. $@ $# $? ~, $(...) `...` $((...)),
 * brace expansion {a,b} {1..5}, globs (* ? [..]), quotes, pipes |, redirects > >> < 2> 2>> 2>&1
 * >&2 << <<- <<< and /dev/null, ; && || !, if/elif/else, while/until, for (also C-style),
 * (( )), ( subshells ), { groups }, functions, and scripts run with bash/sh/./script or on PATH.
 */
(function (root) {
  const HOME = '/home/learner';

  function createShell() {
    const fs = new Map([['/', { dir: true, mode: 0o755 }], ['/home', { dir: true, mode: 0o755 }], [HOME, { dir: true, mode: 0o755 }]]);
    const sh = {
      fs, cwd: HOME, vars: { HOME, PWD: HOME, USER: 'learner', PATH: '/usr/local/bin:/usr/bin:/bin' }, exported: new Set(['HOME', 'PWD', 'USER', 'PATH', 'OLDPWD']),
      funcs: {}, args: [], argv0: 'bash', opts: { e: false, u: false, pipefail: false }, locals: [], noErrexit: 0, funcDepth: 0, loopDepth: 0,
      status: 0, steps: 0, repos: {}, pendingErr: ''
    };
    return sh;
  }

  /* ---------- paths ---------- */
  function norm(sh, p) {
    const parts = (p.startsWith('/') ? p : sh.cwd + '/' + p).split('/');
    const out = [];
    for (const part of parts) {
      if (!part || part === '.') continue;
      if (part === '..') out.pop(); else out.push(part);
    }
    return '/' + out.join('/');
  }
  const parent = (p) => (p.lastIndexOf('/') <= 0 ? '/' : p.slice(0, p.lastIndexOf('/')));
  const base = (p) => p.slice(p.lastIndexOf('/') + 1);
  const children = (sh, dir) => [...sh.fs.keys()].filter((k) => k !== dir && parent(k) === dir).map(base).sort(cmpC);
  const cmpC = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  const join = (dir, name) => (dir === '/' ? '/' + name : dir + '/' + name);

  /* ---------- tokenizer ---------- */
  // Words are lists of segments { t: text, q: 0 (bare) | 1 (single-quoted or escaped) | 2 (double) }.
  // Bare and double-quoted text keep $..., $(...) and `...` as written; they are expanded when the
  // command runs, because a variable may be set earlier on the same line.
  function matchParen(src, i) {
    // src[i] is "("; returns the index of the matching ")", skipping quotes and escapes.
    let depth = 0;
    for (let j = i; j < src.length; j++) {
      const c = src[j];
      if (c === '\\') { j++; continue; }
      if (c === "'") { const k = src.indexOf("'", j + 1); if (k < 0) break; j = k; continue; }
      if (c === '"') { j++; while (j < src.length && src[j] !== '"') { if (src[j] === '\\') j++; j++; } continue; }
      if (c === '(') depth++;
      else if (c === ')') { depth--; if (depth === 0) return j; }
    }
    throw new Error("unexpected EOF while looking for matching `)'");
  }
  function skipDollar(src, i) {
    // src[i] is "$" or "`": returns the index just past a $(...), ${...} or `...` starting there, or -1.
    if (src[i] === '`') { const k = src.indexOf('`', i + 1); if (k < 0) throw new Error('unexpected EOF while looking for matching ``\''); return k + 1; }
    if (src[i + 1] === '(') return matchParen(src, i + 1) + 1;
    if (src[i + 1] === '{') { const k = src.indexOf('}', i + 2); if (k < 0) throw new Error('bad substitution'); return k + 1; }
    return -1;
  }
  const KEYWORD_START = ['do', 'then', 'else', 'elif', '{', '!', 'for', 'while', 'until', 'if'];
  function tokenize(src) {
    const toks = [];
    let i = 0, line = 1, word = null, heredocNext = null, pending = [];
    const push = () => {
      if (!word) return;
      const tok = { w: word, line };
      if (heredocNext) { pending.push({ tok, delim: wordText(word), strip: heredocNext.strip }); tok.hq = word.some((s) => s.q); heredocNext = null; }
      toks.push(tok); word = null;
    };
    const seg = (t, q) => { word = word || []; const last = word[word.length - 1]; if (last && last.q === q) last.t += t; else word.push({ t, q }); };
    const atCommandStart = () => {
      if (word) return false;
      const last = toks[toks.length - 1];
      return !last || (last.op && !/[<>]/.test(last.op)) || (last.w && KEYWORD_START.some((k) => isWord(last, k)));
    };
    while (i < src.length) {
      const c = src[i];
      if (c === '\n') {
        push();
        if (heredocNext) throw new Error("syntax error near unexpected token `newline'");
        toks.push({ op: ';', nl: true, line }); line++; i++;
        if (pending.length) {
          const owner = toks[toks.length - 2];
          for (const h of pending) {
            let body = '';
            while (i < src.length) {
              let j = src.indexOf('\n', i); if (j < 0) j = src.length;
              let ln = src.slice(i, j); i = Math.min(j + 1, src.length); line++;
              if (h.strip) ln = ln.replace(/^\t+/, '');
              if (ln === h.delim) break;
              body += ln + '\n';
            }
            h.tok.body = body;
          }
          // The command now ends on the delimiter line (for the transcript).
          if (owner) owner.line = line - 1;
          toks[toks.length - 1].line = line - 1;
          pending = [];
        }
        continue;
      }
      if (c === ' ' || c === '\t' || c === '\r') { push(); i++; continue; }
      if (c === '#' && !word) { while (i < src.length && src[i] !== '\n') i++; continue; }
      if (c === '\\' && src[i + 1] === '\n') { i += 2; line++; continue; }
      if (c === '\\') { seg(src[i + 1] || '', 1); i += 2; continue; }
      if (c === "'") { const j = src.indexOf("'", i + 1); if (j < 0) throw new Error('unexpected EOF while looking for matching `\''); seg(src.slice(i + 1, j), 1); word.push({ t: '', q: 1 }); i = j + 1; continue; }
      if (c === '"') {
        let j = i + 1, t = '';
        while (j < src.length && src[j] !== '"') {
          if (src[j] === '\\' && j + 1 < src.length) { t += src[j] + src[j + 1]; if (src[j + 1] === '\n') line++; j += 2; continue; }
          if (src[j] === '$' || src[j] === '`') { const k = skipDollar(src, j); if (k > 0) { t += src.slice(j, k); j = k; continue; } }
          if (src[j] === '\n') line++;
          t += src[j++];
        }
        if (j >= src.length) throw new Error('unexpected EOF while looking for matching `"\'');
        seg(t, 2); word.push({ t: '', q: 2 }); i = j + 1; continue;
      }
      if (c === '$' && src[i + 1] === "'") {
        // $'...': ANSI-C quoting, where \n, \t, \\ and \' are escapes.
        let j = i + 2, t = '';
        while (j < src.length && src[j] !== "'") { if (src[j] === '\\' && j + 1 < src.length) { const n = src[j + 1]; t += n === 'n' ? '\n' : n === 't' ? '\t' : n === 'r' ? '\r' : n === 'e' ? '\x1b' : n === 'a' ? '\x07' : n; j += 2; continue; } t += src[j++]; }
        if (j >= src.length) throw new Error('unexpected EOF while looking for matching `\'');
        seg(t, 1); word.push({ t: '', q: 1 }); i = j + 1; continue;
      }
      if (c === '$' || c === '`') { const k = skipDollar(src, i); if (k > 0) { for (const ch of src.slice(i, k)) if (ch === '\n') line++; seg(src.slice(i, k), 0); i = k; continue; } }
      if ('<>|;&()'.includes(c)) {
        let fd = '';
        if ((c === '>') && word && word.length === 1 && word[0].q === 0 && /^[12]$/.test(word[0].t)) { fd = word[0].t; word = null; }
        push();
        if (c === '>') {
          if (src[i + 1] === '>') { toks.push({ op: fd === '2' ? '2>>' : '>>', line }); i += 2; continue; }
          if (src[i + 1] === '&' && /[12]/.test(src[i + 2] || '')) {
            const from = fd === '2' ? '2' : '1', to = src[i + 2];
            toks.push({ op: from === to ? 'noop' : from === '2' ? '2>&1' : '>&2', line }); i += 3; continue;
          }
          if (src[i + 1] === '|') { toks.push({ op: fd === '2' ? '2>' : '>', line }); i += 2; continue; }
          toks.push({ op: fd === '2' ? '2>' : '>', line }); i++; continue;
        }
        if (c === '<') {
          if (src.slice(i, i + 3) === '<<<') { toks.push({ op: '<<<', line }); i += 3; continue; }
          if (src[i + 1] === '<') { const strip = src[i + 2] === '-'; toks.push({ op: '<<', line }); heredocNext = { strip }; i += strip ? 3 : 2; continue; }
          toks.push({ op: '<', line }); i++; continue;
        }
        const two = src.slice(i, i + 2);
        if (two === '&&' || two === '||') { toks.push({ op: two, line }); i += 2; continue; }
        if (c === '&') throw new Error('background jobs (&) are not supported in the practice terminal');
        if (c === '(' && src[i + 1] === '(' && atCommandStart()) {
          const j = matchParen(src, i);
          if (src[j - 1] === ')') { toks.push({ arith: src.slice(i + 2, j - 1), line }); i = j + 1; continue; }
        }
        toks.push({ op: c, line }); i++; continue;
      }
      seg(c, 0); i++;
    }
    push();
    if (heredocNext) throw new Error("syntax error near unexpected token `newline'");
    for (const h of pending) h.tok.body = '';
    return toks;
  }

  /* ---------- parser ---------- */
  const isWord = (tok, w) => tok && tok.w && tok.w.length === 1 && tok.w[0].q === 0 && tok.w[0].t === w;
  const REDIR_OPS = ['>', '>>', '<', '2>', '2>>', '2>&1', '>&2', 'noop', '<<', '<<<'];
  const RESERVED = ['then', 'elif', 'else', 'fi', 'do', 'done', '}', 'esac', 'in'];
  function parse(toks) {
    let p = 0;
    const skipSeps = () => { while (toks[p] && toks[p].op === ';') p++; };
    const skipNl = () => { while (toks[p] && toks[p].nl) p++; };
    const near = (t) => (t ? t.op || (t.arith != null ? '((' : wordText(t.w)) : 'newline');
    const atStop = (stop) => toks[p] && ((stop.words || []).some((s) => isWord(toks[p], s)) || (stop.op && toks[p].op === stop.op));
    const expect = (w) => { if (!isWord(toks[p], w)) throw new Error(p >= toks.length ? `syntax error: unexpected end of file (missing \`${w}')` : `syntax error near unexpected token \`${near(toks[p])}'`); p++; };
    function list(stop) {
      const items = [];
      skipSeps();
      while (p < toks.length && !(stop && atStop(stop))) {
        const startLine = toks[p].line;
        const chain = [{ node: pipeline(), op: null }];
        while (toks[p] && (toks[p].op === '&&' || toks[p].op === '||')) { const op = toks[p++].op; skipNl(); chain.push({ node: pipeline(), op }); }
        const endLine = toks[p - 1] ? toks[p - 1].line : startLine;
        items.push({ chain, startLine, endLine });
        if (toks[p] && toks[p].op === ';') skipSeps();
        else if (p < toks.length && !(stop && atStop(stop))) throw new Error(`syntax error near unexpected token \`${near(toks[p])}'`);
      }
      return items;
    }
    function pipeline() {
      let neg = false;
      if (isWord(toks[p], '!')) { neg = true; p++; }
      const cmds = [command()];
      while (toks[p] && toks[p].op === '|') { p++; skipNl(); cmds.push(command()); }
      return { pipe: cmds, neg };
    }
    function redirect() {
      const op = toks[p++].op;
      if (op === '2>&1' || op === '>&2' || op === 'noop') return { op };
      const t = toks[p];
      if (!t || !t.w) throw new Error(`syntax error near unexpected token \`${near(t)}'`);
      p++;
      return { op, w: t.w, body: t.body, quoted: t.hq };
    }
    const isRedir = (t) => t && t.op && REDIR_OPS.includes(t.op);
    function withRedirs(node) { const redirs = []; while (isRedir(toks[p])) redirs.push(redirect()); return { compound: node, redirs }; }
    function compoundBody() {
      skipSeps();
      const t = toks[p];
      if (isWord(t, '{') || (t && t.op === '(') || isWord(t, 'if') || isWord(t, 'while') || isWord(t, 'until') || isWord(t, 'for')) return command();
      throw new Error(`syntax error near unexpected token \`${near(t)}'`);
    }
    function command() {
      const t = toks[p];
      if (!t) throw new Error('syntax error: unexpected end of file');
      if (t.arith != null) { p++; return withRedirs({ type: 'arith', expr: t.arith }); }
      if (isWord(t, 'if')) {
        p++;
        const clauses = [];
        let elseBody = null;
        for (;;) {
          const cond = list({ words: ['then'] }); expect('then');
          const body = list({ words: ['elif', 'else', 'fi'] });
          clauses.push({ cond, body });
          if (isWord(toks[p], 'elif')) { p++; continue; }
          if (isWord(toks[p], 'else')) { p++; elseBody = list({ words: ['fi'] }); }
          expect('fi');
          break;
        }
        return withRedirs({ type: 'if', clauses, else: elseBody });
      }
      if (isWord(t, 'while') || isWord(t, 'until')) {
        p++;
        const cond = list({ words: ['do'] }); expect('do');
        const body = list({ words: ['done'] }); expect('done');
        return withRedirs({ type: 'while', until: isWord(t, 'until'), cond, body });
      }
      if (isWord(t, 'for')) {
        p++;
        if (toks[p] && toks[p].arith != null) {
          const parts = toks[p++].arith.split(';');
          if (parts.length !== 3) throw new Error("syntax error: expected `for ((init; test; step))'");
          skipSeps(); expect('do');
          const body = list({ words: ['done'] }); expect('done');
          return withRedirs({ type: 'cfor', init: parts[0], test: parts[1], step: parts[2], body });
        }
        const name = toks[p] && toks[p].w ? wordText(toks[p++].w) : null;
        if (!name || !/^[A-Za-z_]\w*$/.test(name)) throw new Error("syntax error near `for': expected `for NAME in WORDS; do ...; done'");
        let words = null;
        skipNl();
        if (isWord(toks[p], 'in')) { p++; words = []; while (toks[p] && toks[p].w) words.push(toks[p++].w); }
        skipSeps(); expect('do');
        const body = list({ words: ['done'] }); expect('done');
        return withRedirs({ type: 'for', name, words, body });
      }
      if (isWord(t, '{')) { p++; const body = list({ words: ['}'] }); expect('}'); return withRedirs({ type: 'group', body }); }
      if (t.op === '(') {
        p++;
        const body = list({ op: ')' });
        if (!toks[p] || toks[p].op !== ')') throw new Error("syntax error: expected `)'");
        p++;
        return withRedirs({ type: 'sub', body });
      }
      if (isWord(t, 'function')) {
        p++;
        const name = toks[p] && toks[p].w ? wordText(toks[p++].w) : '';
        if (toks[p] && toks[p].op === '(' && toks[p + 1] && toks[p + 1].op === ')') p += 2;
        return { compound: { type: 'func', name, body: compoundBody() }, redirs: [] };
      }
      if (t.w && toks[p + 1] && toks[p + 1].op === '(' && toks[p + 2] && toks[p + 2].op === ')') {
        const name = wordText(t.w);
        p += 3;
        return { compound: { type: 'func', name, body: compoundBody() }, redirs: [] };
      }
      if (isWord(t, 'case')) throw new Error('case statements are not supported in the practice terminal: use if/elif');
      if (isWord(t, '[[')) throw new Error('[[ ]] is not supported in the practice terminal: use [ ] instead');
      if (RESERVED.some((k) => isWord(t, k))) throw new Error(`syntax error near unexpected token \`${wordText(t.w)}'`);
      const words = [], redirs = [];
      while (toks[p] && (toks[p].w || isRedir(toks[p]))) {
        if (toks[p].op) redirs.push(redirect());
        else words.push(toks[p++].w);
      }
      if (!words.length && !redirs.length) throw new Error(`syntax error near unexpected token \`${near(toks[p])}'`);
      return { words, redirs };
    }
    const items = list(null);
    return items;
  }
  const wordText = (w) => w.map((s) => s.t).join('');

  /* ---------- expansion ---------- */
  const flow = (kind, code, extra) => Object.assign({ flow: kind, code, out: '', err: '' }, extra || {});
  const carry = (e, out, err) => { if (e && e.flow) { e.out = out + (e.out || ''); e.err = err + (e.err || ''); } return e; };
  function getVar(sh, name, quiet) {
    if (name === '?') return String(sh.status);
    if (name === '#') return String(sh.args.length);
    if (name === '@' || name === '*') return sh.args.join(' ');
    if (name === '$') return '4242';
    if (name === '0') return sh.argv0;
    if (/^\d+$/.test(name)) { const v = sh.args[Number(name) - 1]; if (v == null && sh.opts.u && !quiet) throw flow('exit', 1, { err: `bash: $${name}: unbound variable\n` }); return v == null ? '' : v; }
    const v = sh.vars[name];
    if (v == null && sh.opts.u && !quiet) throw flow('exit', 1, { err: `bash: ${name}: unbound variable\n` });
    return v == null ? '' : v;
  }
  const isSet = (sh, name) => (/^\d+$/.test(name) ? name === '0' || sh.args[Number(name) - 1] != null : '?#@*$'.includes(name) || sh.vars[name] != null);
  // Glob pattern (as in ${x%pat}, case-free) to a regex where * also matches "/".
  function patRe(pat, anchorStart, anchorEnd, lazy) {
    let re = '';
    for (let i = 0; i < pat.length; i++) {
      const c = pat[i];
      if (c === '\\' && i + 1 < pat.length) re += pat[++i].replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
      else if (c === '*') re += lazy ? '[\\s\\S]*?' : '[\\s\\S]*';
      else if (c === '?') re += '[\\s\\S]';
      else if (c === '[') { const j = pat.indexOf(']', i + 2); if (j > i) { re += '[' + pat.slice(i + 1, j).replace(/^!/, '^').replace(/\\/g, '\\\\') + ']'; i = j; } else re += '\\['; }
      else re += c.replace(/[.+^${}()|\\/]/g, '\\$&');
    }
    return new RegExp((anchorStart ? '^' : '') + re + (anchorEnd ? '$' : ''));
  }
  function expandBraced(sh, inner) {
    // inner is the text between ${ and }.
    let m;
    if ((m = inner.match(/^#(\w+|[@*])$/))) return m[1] === '@' || m[1] === '*' ? String(sh.args.length) : String(getVar(sh, m[1]).length);
    if (inner === '#') return String(sh.args.length);
    m = inner.match(/^(\w+|[?#@*$])([\s\S]*)$/);
    if (!m) throw new Error(`\${${inner}}: bad substitution`);
    const name = m[1], rest = m[2];
    if (!rest) return getVar(sh, name);
    const word = (s) => joinPieces(expandText(sh, s, 'dq'));
    const val = () => getVar(sh, name, true);
    let o;
    if ((o = rest.match(/^(:?)([-=+?])([\s\S]*)$/))) {
      const empty = o[1] ? !isSet(sh, name) || val() === '' : !isSet(sh, name);
      if (o[2] === '-') return empty ? word(o[3]) : val();
      if (o[2] === '=') { if (empty) sh.vars[name] = word(o[3]); return sh.vars[name]; }
      if (o[2] === '+') return empty ? '' : word(o[3]);
      if (empty) throw flow('exit', 1, { err: `bash: ${name}: ${o[3] ? word(o[3]) : 'parameter null or not set'}\n` });
      return val();
    }
    if (sh.opts.u && !isSet(sh, name)) getVar(sh, name);
    if ((o = rest.match(/^(%%|%|##|#)([\s\S]*)$/))) {
      const v = val(), pat = joinPieces(expandText(sh, o[2], 'pat'));
      if (o[1][0] === '#') {
        const mm = v.match(patRe(pat, true, false, o[1] === '#'));
        return mm ? v.slice(mm[0].length) : v;
      }
      // Suffix: try every start position; % keeps the shortest match, %% the longest.
      const re = patRe(pat, true, true, false);
      if (o[1] === '%') { for (let s = v.length; s >= 0; s--) if (re.test(v.slice(s))) return v.slice(0, s); }
      else { for (let s = 0; s <= v.length; s++) if (re.test(v.slice(s))) return v.slice(0, s); }
      return v;
    }
    if ((o = rest.match(/^\/(\/?)((?:\\.|[^/])*)(?:\/([\s\S]*))?$/))) {
      const v = val(), pat = joinPieces(expandText(sh, o[2], 'pat')), rep = o[3] == null ? '' : word(o[3]);
      if (!pat) return v;
      const re = patRe(pat, false, false, false);
      const g = new RegExp(re.source, o[1] ? 'g' : '');
      return v.replace(g, () => rep);
    }
    if ((o = rest.match(/^:\s*(-?\d+)(?::\s*(-?\d+))?$/))) {
      const v = val();
      let start = Number(o[1]); if (start < 0) start = Math.max(0, v.length + start);
      if (o[2] == null) return v.slice(start);
      const len = Number(o[2]);
      return len < 0 ? v.slice(start, Math.max(start, v.length + len)) : v.slice(start, start + len);
    }
    if (rest === '^^') return val().toUpperCase();
    if (rest === ',,') return val().toLowerCase();
    if (rest === '^') return val().charAt(0).toUpperCase() + val().slice(1);
    if (rest === ',') return val().charAt(0).toLowerCase() + val().slice(1);
    throw new Error(`\${${inner}}: bad substitution`);
  }
  function cmdSubst(sh, src) {
    const r = subshell(sh, () => runSource(sh, src, null));
    sh.lastSubst = r.code;
    sh.pendingErr += r.err;
    return r.out.replace(/\n+$/, '');
  }
  // Expands $... inside text. ctx: 'bare' (results may be split and globbed), 'dq' (inside "..."),
  // 'heredoc' (an unquoted here-document) or 'pat' (a ${x%pattern}: like dq, but keeps \ escapes).
  // Returns pieces { t, x } where x marks text that came from an expansion, or { at: [...] } for "$@".
  function expandText(sh, text, ctx) {
    const pieces = [];
    let lit = '';
    const flush = () => { if (lit) { pieces.push({ t: lit, x: false }); lit = ''; } };
    const add = (t) => { flush(); pieces.push({ t, x: true }); };
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (c === '\\' && ctx !== 'bare') {
        const n = text[i + 1];
        if (n === '\n') { i++; continue; }
        if (n != null && ('$`\\'.includes(n) || (n === '"' && ctx === 'dq'))) { lit += ctx === 'pat' ? '\\' + n : n; i++; continue; }
        lit += c; continue;
      }
      if (c === '`') { const k = text.indexOf('`', i + 1); add(cmdSubst(sh, text.slice(i + 1, k))); i = k; continue; }
      if (c !== '$') { lit += c; continue; }
      const n = text[i + 1];
      if (n === '(') {
        const k = matchParen(text, i + 1);
        if (text[i + 2] === '(' && text[k - 1] === ')') { add(String(arith(sh, joinPieces(expandText(sh, text.slice(i + 3, k - 1), 'dq'))))); i = k; continue; }
        add(cmdSubst(sh, text.slice(i + 2, k))); i = k; continue;
      }
      if (n === '{') {
        const k = text.indexOf('}', i + 2);
        const inner = text.slice(i + 2, k);
        if ((inner === '@' || inner === '*') && ctx === 'dq' && inner === '@') { flush(); pieces.push({ at: sh.args.slice() }); i = k; continue; }
        add(expandBraced(sh, inner)); i = k; continue;
      }
      if (n === '@' && ctx === 'dq') { flush(); pieces.push({ at: sh.args.slice() }); i++; continue; }
      if (n === '@' && ctx === 'bare') { flush(); pieces.push({ at: sh.args.slice(), split: true }); i++; continue; }
      if (n != null && /[?#@*$0-9]/.test(n)) { add(getVar(sh, n)); i++; continue; }
      const m = text.slice(i + 1).match(/^[A-Za-z_]\w*/);
      if (m) { add(getVar(sh, m[0])); i += m[0].length; continue; }
      lit += c;
    }
    flush();
    return pieces;
  }
  const joinPieces = (ps) => ps.map((p) => (p.at ? p.at.join(' ') : p.t)).join('');
  function braceExpand(w) {
    for (let si = 0; si < w.length; si++) {
      const s = w[si];
      if (s.q !== 0) continue;
      for (let a = 0; a < s.t.length; a++) {
        if (s.t[a] !== '{' || s.t[a - 1] === '$') continue;
        const b = s.t.indexOf('}', a + 1);
        if (b < 0) break;
        const inner = s.t.slice(a + 1, b);
        if (inner.includes('{') || inner.includes('$')) continue;
        let alts = null, m;
        if ((m = inner.match(/^(-?\d+)\.\.(-?\d+)$/))) {
          const x = Number(m[1]), y = Number(m[2]), width = /^-?0\d/.test(m[1]) || /^-?0\d/.test(m[2]) ? Math.max(m[1].length, m[2].length) : 0;
          alts = [];
          for (let v = x; x <= y ? v <= y : v >= y; v += x <= y ? 1 : -1) alts.push(width ? (v < 0 ? '-' + String(-v).padStart(width - 1, '0') : String(v).padStart(width, '0')) : String(v));
        } else if ((m = inner.match(/^([a-zA-Z])\.\.([a-zA-Z])$/))) {
          const x = m[1].charCodeAt(0), y = m[2].charCodeAt(0);
          alts = [];
          for (let v = x; x <= y ? v <= y : v >= y; v += x <= y ? 1 : -1) alts.push(String.fromCharCode(v));
        } else if (inner.includes(',')) alts = inner.split(',');
        if (!alts) continue;
        const pre = s.t.slice(0, a), post = s.t.slice(b + 1);
        return alts.flatMap((alt) => braceExpand([...w.slice(0, si), { t: pre + alt + post, q: 0 }, ...w.slice(si + 1)]));
      }
    }
    return [w];
  }
  function globToRe(g) {
    let re = '';
    for (let i = 0; i < g.length; i++) {
      const c = g[i];
      if (c === '\\' && i + 1 < g.length) re += g[++i].replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
      else if (c === '*') re += '[^/]*';
      else if (c === '?') re += '[^/]';
      else if (c === '[') { const j = g.indexOf(']', i + 2); if (j > i) { re += '[' + g.slice(i + 1, j).replace(/^!/, '^').replace(/\\/g, '\\\\') + ']'; i = j; } else re += '\\['; }
      else re += c.replace(/[.+^${}()|\\]/g, '\\$&');
    }
    return new RegExp('^' + re + '$');
  }
  const hasGlob = (p) => /(^|[^\\])[*?[]/.test(p);
  const unescape = (p) => p.replace(/\\(.)/g, '$1');
  function glob(sh, pattern) {
    const abs = pattern.startsWith('/');
    const parts = pattern.split('/');
    let found = [{ path: abs ? '/' : sh.cwd, shown: abs ? '/' : '' }];
    parts.forEach((part, idx) => {
      if (part === '' ) return;
      const last = idx === parts.length - 1;
      const next = [];
      for (const f of found) {
        if (!hasGlob(part)) {
          const name = unescape(part), p = norm(sh, join(f.path, name));
          if (name === '.' || name === '..' ? true : sh.fs.has(p)) if (last || isDir(sh, p)) next.push({ path: p, shown: f.shown + (f.shown && !f.shown.endsWith('/') ? '/' : '') + name });
          continue;
        }
        if (!isDir(sh, f.path)) continue;
        const re = globToRe(part);
        for (const n of children(sh, f.path)) {
          if (n.startsWith('.') && !part.startsWith('.') && !part.startsWith('\\.')) continue;
          if (!re.test(n)) continue;
          const p = join(f.path, n);
          if (!last && !isDir(sh, p)) continue;
          next.push({ path: p, shown: f.shown + (f.shown && !f.shown.endsWith('/') ? '/' : '') + n });
        }
      }
      found = next;
    });
    const trailing = pattern.endsWith('/') ? '/' : '';
    return found.map((f) => f.shown + trailing).sort(cmpC);
  }
  // A word to its list of fields: brace expansion, ~, $-expansions, word splitting and globbing.
  function expandWord(sh, w) {
    const out = [];
    for (const word of braceExpand(w)) {
      const fields = [];
      let cur = null;
      const start = () => { if (!cur) cur = { t: '', p: '', g: false }; };
      const addText = (s, quoted) => { start(); cur.t += s; if (quoted) cur.p += s.replace(/[*?[\\]/g, '\\$&'); else { cur.p += s; if (/[*?[]/.test(s)) cur.g = true; } };
      const end = () => { if (cur) fields.push(cur); cur = null; };
      const ifs = sh.vars.IFS == null ? ' \t\n' : sh.vars.IFS;
      const addSplit = (s) => {
        if (!ifs) { addText(s, false); return; }
        let token = '';
        for (const ch of s) {
          if (ifs.includes(ch)) {
            if (/\s/.test(ch)) { if (token) { addText(token, false); token = ''; } if (cur) end(); }
            else { addText(token, false); token = ''; end(); }
          } else token += ch;
        }
        if (token) addText(token, false);
      };
      word.forEach((s, i) => {
        if (s.q === 1) { addText(s.t, true); return; }
        let text = s.t;
        if (s.q === 0 && i === 0 && (text === '~' || text.startsWith('~/'))) { addText(HOME, true); text = text.slice(1); }
        for (const pc of expandText(sh, text, s.q === 2 ? 'dq' : 'bare')) {
          if (pc.at) {
            if (pc.split) { addSplit(pc.at.join(' ')); continue; }
            pc.at.forEach((a, k) => { if (k) end(); addText(a, true); });
            continue;
          }
          if (s.q === 2) addText(pc.t, true);
          else if (pc.x) addSplit(pc.t);
          else addText(pc.t, false);
        }
        if (s.q === 2 && s.t === '' ) start();
      });
      end();
      for (const f of fields) {
        if (f.g) { const hits = glob(sh, f.p); if (hits.length) { out.push(...hits); continue; } }
        out.push(f.t);
      }
    }
    return out;
  }
  // A word to one string with no splitting or globbing (assignments, here-strings, case words).
  function expandOne(sh, w) {
    let s = '';
    w.forEach((seg, i) => {
      if (seg.q === 1) { s += seg.t; return; }
      let text = seg.t;
      if (seg.q === 0 && i === 0 && (text === '~' || text.startsWith('~/'))) { s += HOME; text = text.slice(1); }
      s += joinPieces(expandText(sh, text, seg.q === 2 ? 'dq' : 'bare'));
    });
    return s;
  }
  const expandWords = (sh, words) => words.reduce((acc, w) => acc.concat(expandWord(sh, w)), []);

  /* ---------- arithmetic: $(( )) and (( )) ---------- */
  function arith(sh, src) {
    const toks = [];
    const re = /\s*(\d+|[A-Za-z_]\w*|\*\*=?|\+\+|--|<<=?|>>=?|<=|>=|==|!=|&&|\|\||[-+*/%&|^]=|[-+*/%()<>!=?:,~&|^])/y;
    let m;
    re.lastIndex = 0;
    while (re.lastIndex < src.length) {
      const at = re.lastIndex;
      if (/^\s*$/.test(src.slice(at))) break;
      m = re.exec(src);
      if (!m) throw new Error(`${src.trim()}: syntax error in expression (error token is "${src.slice(at).trim()}")`);
      toks.push(m[1]);
    }
    let p = 0;
    const peek = () => toks[p];
    const num = (name) => {
      const v = sh.vars[name];
      if (v == null || v === '') { if (sh.opts.u && v == null) throw flow('exit', 1, { err: `bash: ${name}: unbound variable\n` }); return 0; }
      if (/^\s*-?\d+\s*$/.test(v)) return parseInt(v, 10);
      return arith(sh, v);
    };
    const lit = (t) => {
      if (/^0\d+$/.test(t)) { if (/[89]/.test(t)) throw new Error(`${t}: value too great for base (error token is "${t}")`); return parseInt(t, 8); }
      return parseInt(t, 10);
    };
    const setv = (name, v) => { sh.vars[name] = String(v); return v; };
    const BIN = [['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '<=', '>', '>='], ['<<', '>>'], ['+', '-'], ['*', '/', '%']];
    const apply = (op, a, b) => {
      switch (op) {
        case '+': return a + b; case '-': return a - b; case '*': return a * b;
        case '/': case '%': if (b === 0) throw new Error('division by 0 (error token is "' + b + '")'); return op === '/' ? Math.trunc(a / b) : a % b;
        case '**': return Math.pow(a, b);
        case '<': return +(a < b); case '<=': return +(a <= b); case '>': return +(a > b); case '>=': return +(a >= b);
        case '==': return +(a === b); case '!=': return +(a !== b);
        case '&&': return +(a !== 0 && b !== 0); case '||': return +(a !== 0 || b !== 0);
        case '&': return a & b; case '|': return a | b; case '^': return a ^ b; case '<<': return a << b; case '>>': return a >> b;
      }
      throw new Error('syntax error in expression');
    };
    function comma() { let v = assign(); while (peek() === ',') { p++; v = assign(); } return v; }
    function assign() {
      if (/^[A-Za-z_]\w*$/.test(peek() || '') && /^([-+*/%&|^]|\*\*|<<|>>)?=$/.test(toks[p + 1] || '') && toks[p + 1] !== '==') {
        const name = toks[p], op = toks[p + 1]; p += 2;
        const v = assign();
        return setv(name, op === '=' ? v : apply(op.slice(0, -1), num(name), v));
      }
      return ternary();
    }
    function ternary() {
      const c = binary(0);
      if (peek() === '?') { p++; const a = assign(); if (peek() !== ':') throw new Error('syntax error in expression'); p++; const b = assign(); return c !== 0 ? a : b; }
      return c;
    }
    function binary(level) {
      if (level >= BIN.length) return power();
      let v = binary(level + 1);
      while (BIN[level].includes(peek())) { const op = toks[p++]; const r = binary(level + 1); v = apply(op, v, r); }
      return v;
    }
    function power() { const v = unary(); if (peek() === '**') { p++; return apply('**', v, power()); } return v; }
    function unary() {
      const t = peek();
      if (t === '-') { p++; return -unary(); }
      if (t === '+') { p++; return +unary(); }
      if (t === '!') { p++; return +(unary() === 0); }
      if (t === '~') { p++; return ~unary(); }
      if (t === '++' || t === '--') { p++; const name = toks[p++]; return setv(name, num(name) + (t === '++' ? 1 : -1)); }
      return postfix();
    }
    function postfix() {
      const t = toks[p++];
      if (t === undefined) throw new Error('syntax error: operand expected');
      if (t === '(') { const v = comma(); if (toks[p++] !== ')') throw new Error('missing `)\''); return v; }
      if (/^\d+$/.test(t)) return lit(t);
      if (/^[A-Za-z_]\w*$/.test(t)) {
        if (peek() === '++' || peek() === '--') { const op = toks[p++]; const v = num(t); setv(t, v + (op === '++' ? 1 : -1)); return v; }
        return num(t);
      }
      throw new Error(`syntax error: operand expected (error token is "${t}")`);
    }
    if (!toks.length) return 0;
    const v = comma();
    if (p < toks.length) throw new Error(`syntax error in expression (error token is "${toks.slice(p).join(' ')}")`);
    return v;
  }

  /* ---------- filesystem helpers ---------- */
  const isDir = (sh, p) => sh.fs.has(p) && sh.fs.get(p).dir;
  const isFile = (sh, p) => sh.fs.has(p) && !sh.fs.get(p).dir;
  function writeFile(sh, p, data, append) {
    if (isDir(sh, p)) throw new Error(`${base(p)}: Is a directory`);
    if (!isDir(sh, parent(p))) throw new Error(`${base(p)}: No such file or directory`);
    const old = sh.fs.get(p);
    sh.fs.set(p, { data: append && old ? old.data + data : data, mode: old ? old.mode : 0o644 });
  }
  function copyTree(sh, from, to) {
    for (const [k, v] of [...sh.fs.entries()]) if (k === from || k.startsWith(from + '/')) sh.fs.set(to + k.slice(from.length), { ...v });
  }
  function removeTree(sh, p) { for (const k of [...sh.fs.keys()]) if (k === p || k.startsWith(p + '/')) sh.fs.delete(k); }

  /* ---------- commands ---------- */
  const q = (s) => `‘${s}’`;
  function flags(args, allowed) {
    const f = {}, rest = [];
    let opts = true;
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (opts && a === '--') { opts = false; continue; }
      if (opts && /^-\d+$/.test(a) && allowed.includes('n')) { f.n = a.slice(1); continue; }
      if (opts && a.length > 1 && a[0] === '-') {
        for (let j = 1; j < a.length; j++) {
          const c = a[j];
          if (!allowed.includes(c)) throw new Error(`invalid option -- '${c}'`);
          if (allowed.includes(c + ':')) { f[c] = a.slice(j + 1) || args[++i]; if (f[c] == null) throw new Error(`option requires an argument -- '${c}'`); break; }
          f[c] = true;
        }
      } else rest.push(a);
    }
    return [f, rest];
  }
  const lines = (s) => (s === '' ? [] : s.replace(/\n$/, '').split('\n'));
  const joinLines = (ls) => (ls.length ? ls.join('\n') + '\n' : '');
  const readStdin = (stdin) => (typeof stdin === 'function' ? stdin() : stdin || '');
  function readInputs(sh, files, stdin, name) {
    if (!files.length) return [{ name: null, data: readStdin(stdin) }];
    return files.map((f) => {
      if (f === '-') return { name: '-', data: readStdin(stdin) };
      if (f === '/dev/null') return { name: f, data: '' };
      const p = norm(sh, f);
      if (isDir(sh, p)) return { name: f, err: `${name}: ${f}: Is a directory` };
      if (!isFile(sh, p)) return { name: f, err: `${name}: ${f}: No such file or directory` };
      return { name: f, data: sh.fs.get(p).data };
    });
  }
  const POSIX_CLASSES = { alpha: 'A-Za-z', digit: '0-9', alnum: 'A-Za-z0-9', upper: 'A-Z', lower: 'a-z', space: ' \\t\\n\\r\\f\\v', blank: ' \\t', punct: '!-\\/:-@\\[-`{-~', xdigit: '0-9A-Fa-f' };
  const posixClasses = (re) => re.replace(/\[:(\w+):\]/g, (m, n) => POSIX_CLASSES[n] || m);
  function bre(pattern, icase, ere) {
    // grep/sed regular expressions as a JavaScript RegExp. Basic (BRE): + ? ( ) { } | are literal unless
    // escaped; extended (ERE, -E): they are operators. \< \> are word edges in both.
    let re = '';
    for (let i = 0; i < pattern.length; i++) {
      const c = pattern[i];
      if (c === '[') {
        // Copy a bracket expression as is (a ] right after [ or [^ is literal).
        let j = i + 1;
        if (pattern[j] === '^') j++;
        if (pattern[j] === ']') j++;
        while (j < pattern.length && pattern[j] !== ']') { if (pattern[j] === '[' && pattern[j + 1] === ':') { const k = pattern.indexOf(':]', j + 2); j = k < 0 ? j + 1 : k + 2; } else j++; }
        const body = pattern.slice(i + 1, j).replace(/^(\^?)\]/, '$1\\]').replace(/\\(?!\])/g, '\\\\');
        re += '[' + posixClasses(body) + ']';
        i = j;
        continue;
      }
      if (c === '\\' && i + 1 < pattern.length) {
        const n = pattern[++i];
        if (n === '<' || n === '>') re += '\\b';
        else if ('+?(){}|'.includes(n)) re += ere ? '\\' + n : n;
        else re += '\\' + n;
        continue;
      }
      if ('+?(){}|'.includes(c)) re += ere ? c : '\\' + c;
      else if (c === '*' && (re === '' || re === '^' || (!ere && /(^|[^\\])\($/.test(re)))) re += '\\*';
      else re += c;
    }
    return new RegExp(re, icase ? 'i' : '');
  }

  // sort keys (-k): which part of a line a key covers, following GNU sort.
  function parseKey(spec) {
    const m = String(spec || '').match(/^(\d+)(?:\.(\d+))?([bfnr]*)(?:,(\d+)(?:\.(\d+))?([bfnr]*))?$/);
    if (!m || m[1] === '0') throw new Error(`invalid number at field start: invalid count at start of ${q(spec)}`);
    const o = (m[3] || '') + (m[6] || '');
    return { sf: +m[1], sc: m[2] ? +m[2] : 0, ef: m[4] ? +m[4] : 0, ec: m[5] ? +m[5] : 0, own: o.length > 0, n: o.includes('n'), r: o.includes('r'), f: o.includes('f'), b: o.includes('b') };
  }
  function keyText(line, k, sep) {
    let starts = [], ends = [];
    if (sep != null) {
      let pos = 0;
      for (const part of line.split(sep)) { starts.push(pos); ends.push(pos + part.length); pos += part.length + 1; }
    } else {
      // Without -t a field is a run of non-blanks plus the blanks before it.
      const re = /[ \t]*[^ \t]+/g;
      let m;
      while ((m = re.exec(line))) { starts.push(m.index); ends.push(m.index + m[0].length); }
    }
    let b = k.sf <= starts.length ? starts[k.sf - 1] : line.length;
    if (k.b) while (b < line.length && /[ \t]/.test(line[b])) b++;
    if (k.sc) b = Math.min(b + k.sc - 1, k.sf <= ends.length ? ends[k.sf - 1] : line.length);
    let e = line.length;
    if (k.ef) e = k.ef <= ends.length ? (k.ec ? Math.min(starts[k.ef - 1] + k.ec, ends[k.ef - 1]) : ends[k.ef - 1]) : line.length;
    return line.slice(b, Math.max(b, e));
  }
  const numOf = (s) => { const m = s.match(/^[ \t]*(-?(\d+\.?\d*|\.\d+))/); return m ? parseFloat(m[1]) : 0; };

  // tr sets: ranges (a-z), classes ([:upper:]) and escapes (\n \t \\).
  function trSet(s) {
    const out = [];
    const chars = [];
    for (let i = 0; i < s.length; i++) {
      if (s[i] === '\\' && i + 1 < s.length) { const n = s[++i]; chars.push({ c: n === 'n' ? '\n' : n === 't' ? '\t' : n === 'r' ? '\r' : n }); continue; }
      const m = s.slice(i).match(/^\[:(\w+):\]/);
      if (m) {
        const cls = { upper: 'A-Z', lower: 'a-z', digit: '0-9', alpha: 'A-Za-z', alnum: '0-9A-Za-z', space: '\t\n\v\f\r ', blank: '\t ', punct: '!-/:-@[-`{-~' }[m[1]];
        if (!cls) throw new Error(`invalid character class ${q(m[1])}`);
        for (const c of trSet(cls)) chars.push({ c, cls: true });
        i += m[0].length - 1;
        continue;
      }
      chars.push({ c: s[i] });
    }
    for (let i = 0; i < chars.length; i++) {
      if (!chars[i].cls && chars[i + 1] && chars[i + 1].c === '-' && !chars[i + 1].cls && chars[i + 2]) {
        const a = chars[i].c.charCodeAt(0), b = chars[i + 2].c.charCodeAt(0);
        if (b < a) throw new Error(`range-endpoints of '${chars[i].c}-${chars[i + 2].c}' are in reverse collating sequence order`);
        for (let v = a; v <= b; v++) out.push(String.fromCharCode(v));
        i += 2;
      } else out.push(chars[i].c);
    }
    return out;
  }
  const squeeze = (text, set) => { let o = ''; for (const c of text) if (!(o && o[o.length - 1] === c && set(c))) o += c; return o; };

  // printf: %s %d %i %f %c %x %o %b %% with flags (-, 0, +, space), width and precision; reused while arguments remain.
  function printfFormat(fmt, args) {
    let out = '', k = 0, err = '';
    const esc = (s) => s.replace(/\\(0[0-7]{0,3}|[nt\\"'abfrv]|.)/g, (m, e) => {
      const map = { n: '\n', t: '\t', '\\': '\\', '"': '"', "'": "'", a: '\x07', b: '\b', f: '\f', r: '\r', v: '\v' };
      if (e[0] === '0') return String.fromCharCode(parseInt(e.slice(1) || '0', 8));
      return map[e] != null ? map[e] : '\\' + e;
    });
    do {
      const usedBefore = k;
      out += fmt.replace(/\\(0[0-7]{0,3}|[nt\\"'abfrv]|.)|%([-+ 0#]*)(\d+|\*)?(?:\.(\d*|\*))?([sdifcxXob%])/g, (m, e, fl, width, prec, conv) => {
        if (e != null) return esc(m);
        if (conv === '%') return '%';
        if (width === '*') width = String(parseInt(args[k++] || '0', 10) || 0);
        if (prec === '*') prec = String(parseInt(args[k++] || '0', 10) || 0);
        const v = args[k++];
        let s;
        if (conv === 's') { s = v == null ? '' : v; if (prec != null && prec !== '') s = s.slice(0, +prec); }
        else if (conv === 'b') s = esc(v == null ? '' : v);
        else if (conv === 'c') s = (v || '').charAt(0);
        else {
          let n = 0;
          if (v != null && v !== '') {
            const t = v.trim();
            if (/^[+-]?\d+(\.\d*)?$/.test(t) || (conv === 'f' && /^[+-]?(\d+\.?\d*|\.\d+)$/.test(t))) n = Number(t);
            else if (/^'./.test(t) || /^"./.test(t)) n = t.charCodeAt(1);
            else { err += `printf: ${v}: invalid number\n`; n = 0; }
          }
          if (conv === 'f') s = Math.abs(n).toFixed(prec == null ? 6 : prec === '' ? 0 : +prec);
          else {
            if (/^[+-]?\d+\.\d*$/.test(String(v || '').trim()) && conv !== 'f') { err += `printf: ${v}: invalid number\n`; n = Math.trunc(n); }
            const iv = Math.trunc(Math.abs(n));
            s = conv === 'x' ? iv.toString(16) : conv === 'X' ? iv.toString(16).toUpperCase() : conv === 'o' ? iv.toString(8) : String(iv);
            if (prec != null && prec !== '') s = s.padStart(+prec, '0');
          }
          const neg = n < 0 && (conv === 'f' || conv === 'd' || conv === 'i');
          const sign = neg ? '-' : fl.includes('+') && (conv === 'd' || conv === 'i' || conv === 'f') ? '+' : fl.includes(' ') && (conv === 'd' || conv === 'i' || conv === 'f') ? ' ' : '';
          if (fl.includes('0') && !fl.includes('-') && width && (prec == null || conv === 'f')) s = s.padStart(+width - sign.length, '0');
          s = sign + s;
        }
        if (width) s = fl.includes('-') ? s.padEnd(+width) : s.padStart(+width);
        return s;
      });
      if (k === usedBefore) break;
    } while (k < args.length);
    return { out, err };
  }

  // Runs a command line that is already split into fields (used by xargs and find -exec).
  const SHELL_ONLY = new Set(['cd', 'export', 'unset', 'local', 'read', 'set', 'shift', 'exit', 'return', 'break', 'continue', 'source', '.', 'eval']);
  function runFieldsExternal(sh, fields, who) {
    if (SHELL_ONLY.has(fields[0])) return { err: `${who}: ${fields[0]}: No such file or directory\n`, code: 127 };
    return execFields(sh, fields, null, true);
  }

  function statLine(sh, x, fmt) {
    const p = norm(sh, x), node = sh.fs.get(p);
    const m = node.mode, rwx = (v) => (v & 4 ? 'r' : '-') + (v & 2 ? 'w' : '-') + (v & 1 ? 'x' : '-');
    const size = node.dir ? 4096 : new TextEncoder().encode(node.data).length;
    return fmt.replace(/%([aAnsF%])/g, (mm, c) => (c === 'a' ? m.toString(8) : c === 'A' ? (node.dir ? 'd' : '-') + rwx(m >> 6) + rwx(m >> 3) + rwx(m) : c === 'n' ? x : c === 's' ? String(size) : c === 'F' ? (node.dir ? 'directory' : node.data ? 'regular file' : 'regular empty file') : '%'));
  }

  const CMDS = {
    pwd: (sh) => ({ out: sh.cwd + '\n' }),
    cd(sh, args) {
      if (args.length > 1) return { err: 'bash: cd: too many arguments\n', code: 1 };
      const dash = args[0] === '-';
      const target = norm(sh, args[0] == null ? sh.vars.HOME || HOME : dash ? sh.vars.OLDPWD || sh.cwd : args[0]);
      if (!isDir(sh, target)) return { err: `bash: cd: ${args[0]}: ${sh.fs.has(target) ? 'Not a directory' : 'No such file or directory'}\n`, code: 1 };
      sh.vars.OLDPWD = sh.cwd; sh.cwd = target; sh.vars.PWD = target; return { out: dash ? target + '\n' : '' };
    },
    ls(sh, args) {
      const [f, paths] = flags(args, ['a', '1', 'A', 'F']);
      const show = (dir) => children(sh, dir).filter((n) => f.a || f.A || !n.startsWith('.')).map((n) => n + (f.F && isDir(sh, join(dir, n)) ? '/' : ''));
      if (!paths.length) return { out: joinLines(f.a ? ['.', '..', ...show(sh.cwd)] : show(sh.cwd)) };
      let out = '', err = '', code = 0;
      const files = paths.filter((x) => isFile(sh, norm(sh, x))).sort(cmpC), dirs = paths.filter((x) => isDir(sh, norm(sh, x))).sort(cmpC);
      paths.filter((x) => !sh.fs.has(norm(sh, x))).forEach((x) => { err += `ls: cannot access '${x}': No such file or directory\n`; code = 2; });
      out += joinLines(files);
      dirs.forEach((d, i) => { if (paths.length > 1) out += (files.length || i ? '\n' : '') + d + ':\n'; out += joinLines(show(norm(sh, d))); });
      return { out, err, code };
    },
    mkdir(sh, args) {
      const [f, paths] = flags(args, ['p', 'v']);
      if (!paths.length) return { err: "mkdir: missing operand\nTry 'mkdir --help' for more information.\n", code: 1 };
      let err = '', code = 0;
      for (const x of paths) {
        const p = norm(sh, x);
        if (f.p) { const parts = p.split('/').filter(Boolean); let cur = ''; for (const part of parts) { cur += '/' + part; if (isFile(sh, cur)) { err += `mkdir: cannot create directory ${q(x)}: Not a directory\n`; code = 1; break; } if (!sh.fs.has(cur)) sh.fs.set(cur, { dir: true, mode: 0o755 }); } continue; }
        if (sh.fs.has(p)) { err += `mkdir: cannot create directory ${q(x)}: File exists\n`; code = 1; continue; }
        if (!isDir(sh, parent(p))) { err += `mkdir: cannot create directory ${q(x)}: No such file or directory\n`; code = 1; continue; }
        sh.fs.set(p, { dir: true, mode: 0o755 });
      }
      return { err, code };
    },
    touch(sh, args) {
      let err = '', code = 0;
      for (const x of args) { const p = norm(sh, x); if (sh.fs.has(p)) continue; if (!isDir(sh, parent(p))) { err += `touch: cannot touch ${q(x)}: No such file or directory\n`; code = 1; continue; } sh.fs.set(p, { data: '', mode: 0o644 }); }
      return { err, code };
    },
    echo(sh, args) {
      let nl = true, e = false;
      while (args.length && /^-[neE]+$/.test(args[0])) { for (const c of args[0].slice(1)) { if (c === 'n') nl = false; else if (c === 'e') e = true; else e = false; } args = args.slice(1); }
      let text = args.join(' ');
      if (e) text = text.replace(/\\(0[0-7]{0,3}|[nt\\abfrv]|c)/g, (m, x) => (x === 'c' ? '\u0000' : x[0] === '0' ? String.fromCharCode(parseInt(x.slice(1) || '0', 8)) : { n: '\n', t: '\t', '\\': '\\', a: '\x07', b: '\b', f: '\f', r: '\r', v: '\v' }[x]));
      if (text.includes('\u0000')) { text = text.slice(0, text.indexOf('\u0000')); nl = false; }
      return { out: text + (nl ? '\n' : '') };
    },
    printf(sh, args) {
      if (!args.length) return { err: 'printf: usage: printf format [arguments]\n', code: 2 };
      const r = printfFormat(args[0], args.slice(1));
      return { out: r.out, err: r.err, code: r.err ? 1 : 0 };
    },
    cat(sh, args, stdin) {
      const [f, files] = flags(args, ['n']);
      let out = '', err = '', code = 0;
      for (const r of readInputs(sh, files, stdin, 'cat')) { if (r.err) { err += r.err + '\n'; code = 1; } else out += r.data; }
      if (f.n && out) { let n = 0; out = out.replace(/^(.*)(\n|$)/gm, (m, l, end) => (m === '' ? '' : String(++n).padStart(6) + '\t' + l + end)); }
      return { out, err, code };
    },
    cp(sh, args) {
      const [f, paths] = flags(args, ['r', 'R', 'v', 'a', 'p', 'f']);
      if (paths.length < 2) return { err: paths.length ? `cp: missing destination file operand after ${q(paths[0])}\n` : 'cp: missing file operand\n', code: 1 };
      const dest = norm(sh, paths[paths.length - 1]), srcs = paths.slice(0, -1);
      let err = '', code = 0;
      if (srcs.length > 1 && !isDir(sh, dest)) return { err: `cp: target ${q(paths[paths.length - 1])}${sh.fs.has(dest) ? ' is not a directory' : ': No such file or directory'}\n`, code: 1 };
      for (const s of srcs) {
        const sp = norm(sh, s);
        if (!sh.fs.has(sp)) { err += `cp: cannot stat ${q(s)}: No such file or directory\n`; code = 1; continue; }
        const to = isDir(sh, dest) ? join(dest, base(sp)) : dest;
        if (isDir(sh, sp)) { if (!(f.r || f.R || f.a)) { err += `cp: -r not specified; omitting directory ${q(s)}\n`; code = 1; continue; } if (to === sp || to.startsWith(sp + '/')) { err += `cp: cannot copy a directory, ${q(s)}, into itself, ${q(paths[paths.length - 1])}\n`; code = 1; continue; } copyTree(sh, sp, to); continue; }
        if (to === sp) { err += `cp: ${q(s)} and ${q(paths[paths.length - 1])} are the same file\n`; code = 1; continue; }
        try { const old = sh.fs.get(to); writeFile(sh, to, sh.fs.get(sp).data); if (!old || f.a || f.p) sh.fs.get(to).mode = sh.fs.get(sp).mode; } catch (e) { err += `cp: cannot create regular file ${q(paths[paths.length - 1])}: No such file or directory\n`; code = 1; }
      }
      return { err, code };
    },
    mv(sh, args) {
      const [, paths] = flags(args, ['v', 'f', 'i', 'n']);
      if (paths.length < 2) return { err: paths.length ? `mv: missing destination file operand after ${q(paths[0])}\n` : 'mv: missing file operand\n', code: 1 };
      const dest = norm(sh, paths[paths.length - 1]), srcs = paths.slice(0, -1);
      let err = '', code = 0;
      if (srcs.length > 1 && !isDir(sh, dest)) return { err: `mv: target ${q(paths[paths.length - 1])}${sh.fs.has(dest) ? ' is not a directory' : ': No such file or directory'}\n`, code: 1 };
      for (const s of srcs) {
        const sp = norm(sh, s);
        if (!sh.fs.has(sp)) { err += `mv: cannot stat ${q(s)}: No such file or directory\n`; code = 1; continue; }
        const to = isDir(sh, dest) ? join(dest, base(sp)) : dest;
        if (to === sp) continue;
        if (!isDir(sh, parent(to))) { err += `mv: cannot move ${q(s)} to ${q(paths[paths.length - 1])}: No such file or directory\n`; code = 1; continue; }
        if (to.startsWith(sp + '/')) { err += `mv: cannot move ${q(s)} to a subdirectory of itself, ${q(paths[paths.length - 1] + '/' + base(sp))}\n`; code = 1; continue; }
        removeTree(sh, to); copyTree(sh, sp, to); removeTree(sh, sp);
      }
      return { err, code };
    },
    rm(sh, args) {
      const [f, paths] = flags(args, ['r', 'R', 'f', 'v', 'i', 'd']);
      if (!paths.length && !f.f) return { err: "rm: missing operand\nTry 'rm --help' for more information.\n", code: 1 };
      let err = '', code = 0;
      for (const x of paths) {
        const p = norm(sh, x);
        if (!sh.fs.has(p)) { if (!f.f) { err += `rm: cannot remove ${q(x)}: No such file or directory\n`; code = 1; } continue; }
        if (isDir(sh, p) && !(f.r || f.R)) { if (f.d && !children(sh, p).length) { sh.fs.delete(p); continue; } err += `rm: cannot remove ${q(x)}: Is a directory\n`; code = 1; continue; }
        if (p === HOME || HOME.startsWith(p + '/') || p === '/') { err += `rm: refusing to remove ${q(x)} here\n`; code = 1; continue; }
        removeTree(sh, p);
      }
      return { err, code };
    },
    rmdir(sh, args) {
      let err = '', code = 0;
      for (const x of args) { const p = norm(sh, x); if (!isDir(sh, p)) { err += `rmdir: failed to remove ${q(x)}: ${isFile(sh, p) ? 'Not a directory' : 'No such file or directory'}\n`; code = 1; } else if (children(sh, p).length) { err += `rmdir: failed to remove ${q(x)}: Directory not empty\n`; code = 1; } else sh.fs.delete(p); }
      return { err, code };
    },
    head: (sh, args, stdin) => headTail(sh, args, stdin, 'head'),
    tail: (sh, args, stdin) => headTail(sh, args, stdin, 'tail'),
    wc(sh, args, stdin) {
      const [f, files] = flags(args, ['l', 'w', 'c', 'm']);
      if (f.m) f.c = true;
      const pick = ['l', 'w', 'c'].filter((k) => f[k]);
      const which = pick.length ? pick : ['l', 'w', 'c'];
      const count = (d) => ({ l: (d.match(/\n/g) || []).length, w: d.split(/\s+/).filter(Boolean).length, c: new TextEncoder().encode(d).length });
      const rs = readInputs(sh, files, stdin, 'wc');
      let err = '', code = 0;
      const rows = rs.filter((r) => { if (r.err) { err += r.err + '\n'; code = 1; } return !r.err; }).map((r) => ({ name: r.name, n: count(r.data) }));
      if (rows.length > 1) rows.push({ name: 'total', n: rows.reduce((t, r) => ({ l: t.l + r.n.l, w: t.w + r.n.w, c: t.c + r.n.c }), { l: 0, w: 0, c: 0 }) });
      const width = which.length === 1 && rows.length === 1 ? 1 : files.length ? Math.max(1, String(rows.reduce((m, r) => Math.max(m, r.n.c), 0)).length) : 7;
      const out = rows.map((r) => which.map((k) => String(r.n[k]).padStart(width)).join(' ') + (r.name && r.name !== '-' ? ' ' + r.name : '')).join('\n');
      return { out: out ? out + '\n' : '', err, code };
    },
    sort(sh, args, stdin) {
      const g = {}, keys = [], files = [];
      let sep = null, outFile = null;
      for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (a === '--') { files.push(...args.slice(i + 1)); break; }
        if (a.length > 1 && a[0] === '-') {
          for (let j = 1; j < a.length; j++) {
            const c = a[j];
            if (c === 't') { sep = a.slice(j + 1) || args[++i]; if (sep == null) throw new Error("option requires an argument -- 't'"); if (sep === '\\t') sep = '\t'; if (sep.length !== 1) throw new Error(`multi-character tab ${q(sep)}`); break; }
            if (c === 'k') { keys.push(parseKey(a.slice(j + 1) || args[++i])); break; }
            if (c === 'o') { outFile = a.slice(j + 1) || args[++i]; break; }
            if ('rnusfb'.includes(c)) g[c] = true; else throw new Error(`invalid option -- '${c}'`);
          }
        } else files.push(a);
      }
      let all = [];
      for (const r of readInputs(sh, files, stdin, 'sort')) { if (r.err) return { err: r.err.replace('sort: ', 'sort: cannot read: ') + '\n', code: 2 }; all = all.concat(lines(r.data)); }
      const eff = (keys.length ? keys : [{ sf: 1, sc: 0, ef: 0, ec: 0, whole: true }]).map((k) => (k.own ? k : { ...k, n: !!g.n, r: !!g.r, f: !!g.f, b: k.b || !!g.b }));
      const cmpKeys = (a, b) => {
        for (const k of eff) {
          const ka = k.whole ? a : keyText(a, k, sep), kb = k.whole ? b : keyText(b, k, sep);
          let c;
          if (k.n) { const x = numOf(ka), y = numOf(kb); c = x < y ? -1 : x > y ? 1 : 0; }
          else if (k.f) c = cmpC(ka.toUpperCase(), kb.toUpperCase());
          else c = cmpC(k.b ? ka.replace(/^[ \t]+/, '') : ka, k.b ? kb.replace(/^[ \t]+/, '') : kb);
          if (c) return k.r ? -c : c;
        }
        return 0;
      };
      all.sort((a, b) => cmpKeys(a, b) || (g.u || g.s ? 0 : g.r ? -cmpC(a, b) : cmpC(a, b)));
      if (g.u) all = all.filter((x, i) => i === 0 || cmpKeys(x, all[i - 1]) !== 0);
      if (outFile) { try { writeFile(sh, norm(sh, outFile), joinLines(all)); } catch (e) { return { err: `sort: open failed: ${outFile}: No such file or directory\n`, code: 2 }; } return {}; }
      return { out: joinLines(all) };
    },
    uniq(sh, args, stdin) {
      const [f, files] = flags(args, ['c', 'd', 'u', 'i']);
      const r = readInputs(sh, files.slice(0, 1), stdin, 'uniq')[0];
      if (r.err) return { err: r.err + '\n', code: 1 };
      const groups = [];
      const same = (a, b) => (f.i ? a.toLowerCase() === b.toLowerCase() : a === b);
      for (const l of lines(r.data)) { const g = groups[groups.length - 1]; if (g && same(g.l, l)) g.n++; else groups.push({ l, n: 1 }); }
      return { out: joinLines(groups.filter((g) => (!f.d || g.n > 1) && (!f.u || g.n === 1)).map((g) => (f.c ? String(g.n).padStart(7) + ' ' : '') + g.l)) };
    },
    grep(sh, args, stdin) {
      const f = {}, pats = [], rest = [], include = [], exclude = [];
      let opts = true;
      for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (opts && a === '--') { opts = false; continue; }
        if (opts && a.startsWith('--')) {
          const m = a.match(/^--(include|exclude|color|colour)(?:=(.*))?$/);
          if (!m) throw new Error(`unrecognized option '${a}'`);
          if (m[1] === 'include') include.push(m[2] || ''); else if (m[1] === 'exclude') exclude.push(m[2] || '');
          continue;
        }
        if (opts && a.length > 1 && a[0] === '-') {
          for (let j = 1; j < a.length; j++) {
            const c = a[j];
            if (c === 'e') { const v = a.slice(j + 1) || args[++i]; if (v == null) throw new Error("option requires an argument -- 'e'"); pats.push(v); break; }
            if (!'ivcnwEFoqrRlLhHxs'.includes(c)) throw new Error(`invalid option -- '${c}'\nUsage: grep [OPTION]... PATTERNS [FILE]...`);
            f[c] = true;
          }
        } else rest.push(a);
      }
      if (!pats.length) { if (!rest.length) return { err: "Usage: grep [OPTION]... PATTERNS [FILE]...\nTry 'grep --help' for more information.\n", code: 2 }; pats.push(rest.shift()); }
      const sources = [];
      for (const pat of pats) for (const one of pat.split('\n')) {
        let src;
        try { src = f.F ? one.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') : bre(one, false, f.E).source; } catch (e) { return { err: 'grep: Invalid regular expression\n', code: 2 }; }
        if (f.x) src = '^(?:' + src + ')$';
        if (f.w) src = '(?<![A-Za-z0-9_])(?:' + src + ')(?![A-Za-z0-9_])';
        sources.push('(?:' + src + ')');
      }
      let re;
      try { re = new RegExp(sources.join('|'), f.i ? 'i' : ''); } catch (e) { return { err: 'grep: Invalid regular expression\n', code: 2 }; }
      const reG = new RegExp(re.source, re.flags + 'g');
      const recursive = f.r || f.R;
      let files = rest;
      const inputs = [];
      let err = '';
      const keep = (name) => (!include.length || include.some((g) => globToRe(g).test(name))) && !exclude.some((g) => globToRe(g).test(name));
      if (recursive) {
        const walk = (abs, shown) => { for (const n of children(sh, abs)) { const p = join(abs, n), s = shown ? (shown.endsWith('/') ? shown + n : shown + '/' + n) : n; if (isDir(sh, p)) walk(p, s); else if (keep(n)) inputs.push({ name: s, data: sh.fs.get(p).data }); } };
        if (!files.length) walk(sh.cwd, '');
        for (const x of files) { const p = norm(sh, x); if (isDir(sh, p)) walk(p, x); else if (isFile(sh, p)) inputs.push({ name: x, data: sh.fs.get(p).data }); else inputs.push({ name: x, err: `grep: ${x}: No such file or directory` }); }
      } else {
        inputs.push(...readInputs(sh, files, stdin, 'grep').map((r) => (r.name === null ? { ...r, name: '(standard input)' } : r)));
      }
      const multi = f.H || (!f.h && (recursive ? !(files.length === 1 && isFile(sh, norm(sh, files[0]))) : files.length > 1));
      let out = '', any = false;
      for (const r of inputs) {
        if (r.err) { if (!f.s) err += r.err + '\n'; continue; }
        let n = 0;
        const pre = multi ? r.name + ':' : '';
        lines(r.data).forEach((l, i) => {
          if (re.test(l) === !!f.v) return;
          n++; any = true;
          if (f.c || f.l || f.L || f.q) return;
          if (f.o) { if (f.v) return; reG.lastIndex = 0; let m; while ((m = reG.exec(l))) { if (m[0] === '') { reG.lastIndex++; continue; } out += pre + (f.n ? i + 1 + ':' : '') + m[0] + '\n'; } return; }
          out += pre + (f.n ? i + 1 + ':' : '') + l + '\n';
        });
        if (f.l && n) out += r.name + '\n';
        else if (f.L && !n) out += r.name + '\n';
        else if (f.c && !f.l && !f.L) out += pre + n + '\n';
      }
      return { out: f.q ? '' : out, err, code: f.q && any ? 0 : err ? 2 : (f.L ? out !== '' : any) ? 0 : 1 };
    },
    cut(sh, args, stdin) {
      let delim = '\t', list = null, mode = null, onlyDelim = false, complement = false, outDelim = null;
      const files = [];
      for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (a === '--complement') { complement = true; continue; }
        if (a.startsWith('--output-delimiter=')) { outDelim = a.slice(19); continue; }
        if (a.length > 1 && a[0] === '-') {
          for (let j = 1; j < a.length; j++) {
            const c = a[j];
            if (c === 'd') { delim = a.slice(j + 1) || args[++i]; if (delim == null) throw new Error("option requires an argument -- 'd'"); if (delim.length !== 1) throw new Error('the delimiter must be a single character'); break; }
            if (c === 'f' || c === 'c' || c === 'b') { if (mode) throw new Error('only one list may be specified'); mode = c === 'f' ? 'f' : 'c'; list = a.slice(j + 1) || args[++i]; break; }
            if (c === 's') { onlyDelim = true; continue; }
            throw new Error(`invalid option -- '${c}'`);
          }
        } else files.push(a);
      }
      if (!mode) throw new Error('you must specify a list of bytes, characters, or fields');
      const ranges = String(list).split(',').map((part) => {
        const m = part.match(/^(\d*)-(\d*)$/) || part.match(/^(\d+)$/);
        if (!m || part === '-' || m[0] === '') throw new Error(`invalid field range\nTry 'cut --help' for more information.`);
        if (m.length === 2) return { a: +m[1], b: +m[1] };
        const a = m[1] ? +m[1] : 1, b = m[2] ? +m[2] : Infinity;
        if (a === 0) throw new Error('fields and positions are numbered from 1');
        return { a, b };
      });
      if (ranges.some((r) => r.a === 0)) throw new Error('fields and positions are numbered from 1');
      const sel = (i) => ranges.some((r) => i >= r.a && i <= r.b) !== complement;
      let out = '', err = '', code = 0;
      for (const r of readInputs(sh, files, stdin, 'cut')) {
        if (r.err) { err += r.err + '\n'; code = 1; continue; }
        for (const l of lines(r.data)) {
          if (mode === 'c') { out += [...l].filter((_, i) => sel(i + 1)).join('') + '\n'; continue; }
          if (!l.includes(delim)) { if (!onlyDelim) out += l + '\n'; continue; }
          out += l.split(delim).filter((_, i) => sel(i + 1)).join(outDelim == null ? delim : outDelim) + '\n';
        }
      }
      return { out, err, code };
    },
    tr(sh, args, stdin) {
      const [f, sets] = flags(args, ['d', 's', 'c', 'C']);
      if (f.C) f.c = true;
      if (!sets.length) throw new Error("missing operand\nTry 'tr --help' for more information.");
      if (f.d && !f.s && sets.length > 1) throw new Error(`extra operand ${q(sets[1])}\nOnly one string may be given when deleting without squeezing repeats.`);
      if (!f.d && !f.s && sets.length < 2) throw new Error(`missing operand after ${q(sets[0])}\nTwo strings must be given when translating.`);
      if (sets.length > 2) throw new Error(`extra operand ${q(sets[2])}`);
      const s1 = trSet(sets[0]), in1 = new Set(s1), mem1 = (c) => in1.has(c) !== !!f.c;
      let text = readStdin(stdin);
      if (f.d) {
        text = [...text].filter((c) => !mem1(c)).join('');
        if (f.s && sets[1] != null) { const s2 = new Set(trSet(sets[1])); text = squeeze(text, (c) => s2.has(c)); }
        return { out: text };
      }
      if (sets.length >= 2) {
        const s2 = trSet(sets[1]);
        if (!s2.length) throw new Error('when not truncating set1, string2 must be non-empty');
        const map = new Map();
        if (!f.c) s1.forEach((c, i) => map.set(c, s2[Math.min(i, s2.length - 1)]));
        text = [...text].map((c) => (f.c ? (in1.has(c) ? c : s2[s2.length - 1]) : map.has(c) ? map.get(c) : c)).join('');
        if (f.s) { const in2 = new Set(s2); text = squeeze(text, (c) => in2.has(c)); }
        return { out: text };
      }
      return { out: squeeze(text, mem1) };
    },
    sed(sh, args, stdin) {
      let quiet = false, ere = false, inPlace = null;
      const scripts = [], files = [];
      for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (a.startsWith('--expression=')) { scripts.push(a.slice(13)); continue; }
        if (a === '--quiet' || a === '--silent') { quiet = true; continue; }
        if (a.startsWith('-i') || a.startsWith('--in-place')) { inPlace = a.startsWith('-i') ? a.slice(2) : (a.split('=')[1] || ''); continue; }
        if (a.length > 1 && a[0] === '-' ) {
          let used = false;
          for (let j = 1; j < a.length; j++) {
            const c = a[j];
            if (c === 'n') quiet = true;
            else if (c === 'E' || c === 'r') ere = true;
            else if (c === 's') { /* separate files: implied by -i */ }
            else if (c === 'e') { scripts.push(a.slice(j + 1) || args[++i]); used = true; break; }
            else throw new Error(`invalid option -- '${c}'`);
          }
          if (used) continue;
          continue;
        }
        files.push(a);
      }
      if (!scripts.length) { if (!files.length) throw new Error("no script specified\nUsage: sed [OPTION]... {script-only-if-no-other-script} [input-file]..."); scripts.push(files.shift()); }
      const prog = parseSed(scripts.join('\n'), ere);
      if (inPlace != null) {
        if (!files.length) throw new Error('no input files');
        let err = '', code = 0;
        for (const x of files) {
          const p = norm(sh, x);
          if (!isFile(sh, p)) { err += `sed: can't read ${x}: No such file or directory\n`; code = 2; continue; }
          const node = sh.fs.get(p);
          const r = runSed(prog, lines(node.data), quiet);
          if (inPlace) { const bp = p + inPlace; sh.fs.set(bp, { data: node.data, mode: node.mode }); }
          node.data = r.out;
        }
        return { err, code };
      }
      let all = [], err = '', code = 0;
      for (const r of readInputs(sh, files, stdin, 'sed')) { if (r.err) { err += r.err.replace(/^sed: (.*): No such file or directory$/, "sed: can't read $1: No such file or directory") + '\n'; code = 2; continue; } all = all.concat(lines(r.data)); }
      const r = runSed(prog, all, quiet);
      return { out: r.out, err, code: r.code != null ? r.code : code };
    },
    find(sh, args) {
      let i = 0;
      const paths = [];
      while (i < args.length && !/^[-!(]/.test(args[i])) paths.push(args[i++]);
      if (!paths.length) paths.push('.');
      const toks = args.slice(i);
      let maxdepth = Infinity, mindepth = 0, depthFirst = false, hasAction = false, k = 0;
      const pending = [];
      const need = (t) => { if (k >= toks.length) throw new Error(`missing argument to \`${t}'`); return toks[k++]; };
      function orE() { let a = andE(); while (toks[k] === '-o' || toks[k] === '-or') { k++; const b = andE(); const x = a; a = { or: [x, b] }; } return a; }
      function andE() {
        let a = notE();
        while (k < toks.length && toks[k] !== '-o' && toks[k] !== '-or' && toks[k] !== ')') { if (toks[k] === '-a' || toks[k] === '-and') k++; const b = notE(); const x = a; a = { and: [x, b] }; }
        return a;
      }
      function notE() { if (toks[k] === '!' || toks[k] === '-not') { k++; return { not: notE() }; } return prim(); }
      function prim() {
        const t = toks[k++];
        if (t === '(') { const e = orE(); if (toks[k++] !== ')') throw new Error("invalid expression; I was expecting to find a ')' somewhere but did not see one."); return e; }
        if (t === '-name' || t === '-iname') { const re = globToRe(need(t)); return { test: (n) => (t === '-iname' ? new RegExp(re.source, 'i') : re).test(n.name) }; }
        if (t === '-path' || t === '-ipath') { const pat = need(t); const re = new RegExp(patRe(pat, true, true).source, t === '-ipath' ? 'i' : ''); return { test: (n) => re.test(n.shown) }; }
        if (t === '-type') { const c = need(t); if (!['f', 'd'].includes(c)) throw new Error(`Unknown argument to -type: ${c}`); return { test: (n) => (c === 'd') === !!n.node.dir }; }
        if (t === '-empty') return { test: (n) => (n.node.dir ? !children(sh, n.path).length : n.node.data === '') };
        if (t === '-size') {
          const v = need(t), m = v.match(/^([+-]?)(\d+)([bckMG]?)$/);
          if (!m) throw new Error(`invalid argument \`${v}' to \`-size'`);
          const unit = { '': 512, b: 512, c: 1, k: 1024, M: 1048576, G: 1073741824 }[m[3]], want = +m[2];
          return { test: (n) => { const bytes = n.node.dir ? 4096 : new TextEncoder().encode(n.node.data).length; const u = Math.ceil(bytes / unit); return m[1] === '+' ? u > want : m[1] === '-' ? u < want : u === want; } };
        }
        if (t === '-maxdepth') { maxdepth = +need(t); return { test: () => true }; }
        if (t === '-mindepth') { mindepth = +need(t); return { test: () => true }; }
        if (t === '-print') { hasAction = true; return { act: 'print' }; }
        if (t === '-delete') { hasAction = true; depthFirst = true; return { act: 'delete' }; }
        if (t === '-exec') {
          hasAction = true;
          const cmd = [];
          while (k < toks.length && toks[k] !== ';' && !(toks[k] === '+' && cmd[cmd.length - 1] === '{}')) cmd.push(toks[k++]);
          if (k >= toks.length) throw new Error("missing argument to `-exec'");
          const plus = toks[k++] === '+';
          if (!cmd.length) throw new Error("missing argument to `-exec'");
          return { act: 'exec', cmd, plus };
        }
        if (t == null) throw new Error('expected an expression');
        throw new Error(`unknown predicate \`${t}'`);
      }
      const expr = toks.length ? orE() : null;
      if (k < toks.length) throw new Error(`paths must precede expression: \`${toks[k]}'`);
      let out = '', err = '', code = 0;
      const plusRuns = new Map();
      function ev(e, n) {
        if (!e) return true;
        if (e.or) return ev(e.or[0], n) || ev(e.or[1], n);
        if (e.and) return ev(e.and[0], n) && ev(e.and[1], n);
        if (e.not) return !ev(e.not, n);
        if (e.test) return e.test(n);
        if (e.act === 'print') { out += n.shown + '\n'; return true; }
        if (e.act === 'delete') {
          if (n.node.dir && children(sh, n.path).length) { err += `find: cannot delete ${q(n.shown)}: Directory not empty\n`; code = 1; return false; }
          if (n.path === HOME || n.path === sh.cwd) return true;
          sh.fs.delete(n.path); return true;
        }
        if (e.act === 'exec') {
          if (e.plus) { if (!plusRuns.has(e)) plusRuns.set(e, []); plusRuns.get(e).push(n.shown); return true; }
          const r = runFieldsExternal(sh, e.cmd.map((a) => a.split('{}').join(n.shown)), 'find');
          out += r.out || ''; err += r.err || '';
          return !r.code;
        }
        return true;
      }
      function visit(path, shown, depth) {
        const node = sh.fs.get(path);
        const n = { path, shown, depth, node, name: depth === 0 ? (base(shown.replace(/\/+$/, '')) || shown) : base(path) };
        const kids = node.dir && depth < maxdepth ? children(sh, path) : [];
        const self = () => { if (depth >= mindepth) { const ok = ev(expr, n); if (ok && !hasAction) out += shown + '\n'; } };
        if (!depthFirst) self();
        for (const c of kids) visit(join(path, c), shown.endsWith('/') ? shown + c : shown + '/' + c, depth + 1);
        if (depthFirst) self();
      }
      for (const p of paths) {
        const abs = norm(sh, p);
        if (!sh.fs.has(abs)) { err += `find: ${q(p)}: No such file or directory\n`; code = 1; continue; }
        visit(abs, p, 0);
      }
      for (const [e, items] of plusRuns) {
        const r = runFieldsExternal(sh, e.cmd.slice(0, -1).concat(items), 'find');
        out += r.out || ''; err += r.err || '';
        if (r.code) code = 1;
      }
      return { out, err, code };
    },
    xargs(sh, args, stdin) {
      let n = 0, rep = null, noEmpty = false, i = 0;
      for (; i < args.length; i++) {
        const a = args[i];
        if (a === '-r' || a === '--no-run-if-empty') { noEmpty = true; continue; }
        if (a.startsWith('-n')) { n = parseInt(a.slice(2) || args[++i], 10); continue; }
        if (a.startsWith('-I')) { rep = a.slice(2) || args[++i]; continue; }
        if (a === '--') { i++; break; }
        if (a[0] === '-' && a.length > 1) throw new Error(`invalid option -- '${a.slice(1)}'`);
        break;
      }
      const cmd = args.slice(i).length ? args.slice(i) : ['echo'];
      const data = readStdin(stdin);
      let out = '', err = '', code = 0;
      const run = (fields) => { const r = runFieldsExternal(sh, fields, 'xargs'); out += r.out || ''; err += r.err || ''; if (r.code === 127) code = 127; else if (r.code && code !== 127) code = 123; };
      if (rep != null) {
        for (const l of lines(data)) { const item = l.replace(/^[ \t]+/, ''); if (!item) continue; run(cmd.map((a) => a.split(rep).join(item))); }
        return { out, err, code };
      }
      const items = [];
      const re = /\s*(?:'([^']*)'|"([^"]*)"|((?:\\.|[^\s'"\\])+))/gy;
      let m, cur = null;
      let pos = 0;
      while (pos < data.length) {
        if (/\s/.test(data[pos])) { if (cur != null) { items.push(cur); cur = null; } pos++; continue; }
        re.lastIndex = pos;
        m = re.exec(data);
        if (!m) throw new Error('unmatched quote; by default quotes are special to xargs unless you use the -0 option');
        cur = (cur || '') + (m[1] != null ? m[1] : m[2] != null ? m[2] : m[3].replace(/\\(.)/g, '$1'));
        pos = re.lastIndex;
      }
      if (cur != null) items.push(cur);
      if (!items.length) { if (!noEmpty) run(cmd); return { out, err, code }; }
      const size = n > 0 ? n : items.length;
      for (let s = 0; s < items.length; s += size) run(cmd.concat(items.slice(s, s + size)));
      return { out, err, code };
    },
    tee(sh, args, stdin) {
      const [f, files] = flags(args, ['a']);
      const data = readStdin(stdin);
      let err = '', code = 0;
      for (const x of files) { try { writeFile(sh, norm(sh, x), data, f.a); } catch (e) { err += `tee: ${x}: No such file or directory\n`; code = 1; } }
      return { out: data, err, code };
    },
    basename(sh, args) {
      if (!args.length) throw new Error('missing operand');
      let s = args[0].replace(/\/+$/, '');
      if (s === '' && args[0]) return { out: '/\n' };
      s = s.slice(s.lastIndexOf('/') + 1);
      if (args[1] && s !== args[1] && s.endsWith(args[1])) s = s.slice(0, -args[1].length);
      return { out: s + '\n' };
    },
    dirname(sh, args) {
      if (!args.length) throw new Error('missing operand');
      let s = args[0].replace(/\/+$/, '');
      if (s === '') return { out: (args[0].startsWith('/') ? '/' : '.') + '\n' };
      const i = s.lastIndexOf('/');
      if (i < 0) return { out: '.\n' };
      s = s.slice(0, i).replace(/\/+$/, '');
      return { out: (s || '/') + '\n' };
    },
    seq(sh, args) {
      let sep = '\n';
      const nums = [];
      for (let i = 0; i < args.length; i++) { if (args[i] === '-s') { sep = args[++i]; continue; } if (args[i].startsWith('-s') && !/^-\d/.test(args[i])) { sep = args[i].slice(2); continue; } nums.push(args[i]); }
      if (!nums.length || nums.length > 3 || nums.some((x) => !/^-?\d+$/.test(x))) throw new Error(nums.length ? `invalid argument: ${q(nums.find((x) => !/^-?\d+$/.test(x)) || nums[3])}` : 'missing operand');
      const [a, s, b] = nums.length === 1 ? [1, 1, +nums[0]] : nums.length === 2 ? [+nums[0], 1, +nums[1]] : [+nums[0], +nums[1], +nums[2]];
      if (s === 0) throw new Error("invalid Zero increment value: '0'");
      const vals = [];
      for (let v = a; s > 0 ? v <= b : v >= b; v += s) { vals.push(String(v)); if (vals.length > 100000) break; }
      return { out: vals.length ? vals.join(sep) + '\n' : '' };
    },
    stat(sh, args) {
      let fmt = null;
      const files = [];
      for (let i = 0; i < args.length; i++) { if (args[i] === '-c') fmt = args[++i]; else if (args[i].startsWith('--format=')) fmt = args[i].slice(9); else if (args[i].startsWith('-c')) fmt = args[i].slice(2); else files.push(args[i]); }
      if (fmt == null) throw new Error('the practice terminal only supports stat -c FORMAT (for example stat -c "%a %n" file)');
      if (!files.length) throw new Error('missing operand');
      let out = '', err = '', code = 0;
      for (const x of files) { if (!sh.fs.has(norm(sh, x))) { err += `stat: cannot statx ${q(x)}: No such file or directory\n`; code = 1; continue; } out += statLine(sh, x, fmt) + '\n'; }
      return { out, err, code };
    },
    comm(sh, args, stdin) {
      const [f, files] = flags(args, ['1', '2', '3']);
      if (files.length !== 2) throw new Error(files.length < 2 ? 'missing operand' : `extra operand ${q(files[2])}`);
      const rs = readInputs(sh, files, stdin, 'comm');
      const bad = rs.find((r) => r.err);
      if (bad) return { err: bad.err + '\n', code: 1 };
      const a = lines(rs[0].data), b = lines(rs[1].data);
      const col = (n) => { let p = ''; if (n >= 2 && !f[1]) p += '\t'; if (n >= 3 && !f[2]) p += '\t'; return p; };
      let out = '', i = 0, j = 0;
      while (i < a.length || j < b.length) {
        if (j >= b.length || (i < a.length && a[i] < b[j])) { if (!f[1]) out += a[i] + '\n'; i++; }
        else if (i >= a.length || b[j] < a[i]) { if (!f[2]) out += col(2) + b[j] + '\n'; j++; }
        else { if (!f[3]) out += col(3) + a[i] + '\n'; i++; j++; }
      }
      return { out };
    },
    paste(sh, args, stdin) {
      let delims = '\t', serial = false;
      const files = [];
      for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (a === '-s') { serial = true; continue; }
        if (a === '-d') { delims = args[++i]; continue; }
        if (a.startsWith('-d')) { delims = a.slice(2); continue; }
        if (/^-s?d/.test(a)) { serial = true; delims = a.slice(a.indexOf('d') + 1) || args[++i]; continue; }
        files.push(a);
      }
      const ds = trSet(delims.replace(/\\0/g, ''));
      const d = (k) => (ds.length ? ds[k % ds.length] : '');
      const rs = readInputs(sh, files.length ? files : ['-'], stdin, 'paste');
      const bad = rs.find((r) => r.err);
      if (bad) return { err: bad.err + '\n', code: 1 };
      const cols = rs.map((r) => lines(r.data));
      if (serial) return { out: cols.map((c) => c.reduce((acc, x, k) => (k ? acc + d(k - 1) + x : x), '') + '\n').join('') };
      const rows = Math.max(0, ...cols.map((c) => c.length));
      let out = '';
      for (let r = 0; r < rows; r++) out += cols.map((c) => (c[r] == null ? '' : c[r])).reduce((acc, x, k) => (k ? acc + d(k - 1) + x : x), '') + '\n';
      return { out };
    },
    sleep(sh, args) { if (!args.length || args.some((a) => !/^\d+(\.\d+)?[smhd]?$/.test(a))) throw new Error(args.length ? `invalid time interval ${q(args.find((a) => !/^\d+(\.\d+)?[smhd]?$/.test(a)))}` : 'missing operand'); return {}; },
    chmod(sh, args) {
      if (args.length < 2) return { err: 'chmod: missing operand\n', code: 1 };
      const [mode, ...paths] = args;
      let err = '', code = 0;
      for (const x of paths) {
        const p = norm(sh, x), node = sh.fs.get(p);
        if (!node) { err += `chmod: cannot access ${q(x)}: No such file or directory\n`; code = 1; continue; }
        if (/^[0-7]{3,4}$/.test(mode)) { node.mode = parseInt(mode, 8) & 0o777; continue; }
        let m = node.mode;
        for (const part of mode.split(',')) {
          const mm = part.match(/^([ugoa]*)([+\-=])([rwx]*)$/);
          if (!mm) return { err: `chmod: invalid mode: ${q(mode)}\n`, code: 1 };
          const who = mm[1] || 'a', bits = (mm[3].includes('r') ? 4 : 0) | (mm[3].includes('w') ? 2 : 0) | (mm[3].includes('x') ? 1 : 0);
          let mask = 0, val = 0;
          for (const [w, sh2] of [['u', 6], ['g', 3], ['o', 0]]) if (who.includes(w) || who.includes('a')) { mask |= 7 << sh2; val |= bits << sh2; }
          // Without u/g/o, + and - follow the umask (022): "+w" only adds the owner's write bit.
          if (!mm[1] && mm[2] !== '=') val &= ~0o022;
          m = mm[2] === '+' ? m | val : mm[2] === '-' ? m & ~val : (m & ~mask) | val;
        }
        node.mode = m;
      }
      return { err, code };
    },
    export(sh, args) {
      for (const a of args) {
        if (a === '-p' || a === '-n') continue;
        const i = a.indexOf('=');
        const name = i > 0 ? a.slice(0, i) : a;
        if (!/^[A-Za-z_]\w*$/.test(name)) return { err: `bash: export: \`${a}': not a valid identifier\n`, code: 1 };
        if (i > 0) sh.vars[name] = a.slice(i + 1);
        sh.exported.add(name);
      }
      return {};
    },
    unset(sh, args) {
      let fn = false;
      for (const a of args) { if (a === '-f') { fn = true; continue; } if (a === '-v') continue; if (fn) delete sh.funcs[a]; else { delete sh.vars[a]; sh.exported.delete(a); } }
      return {};
    },
    local(sh, args) {
      if (!sh.funcDepth) return { err: 'bash: local: can only be used in a function\n', code: 1 };
      const frame = sh.locals[sh.locals.length - 1];
      for (const a of args) {
        const i = a.indexOf('=');
        const name = i > 0 ? a.slice(0, i) : a;
        if (!/^[A-Za-z_]\w*$/.test(name)) return { err: `bash: local: \`${a}': not a valid identifier\n`, code: 1 };
        if (!frame.has(name)) frame.set(name, sh.vars[name]);
        sh.vars[name] = i > 0 ? a.slice(i + 1) : '';
      }
      return {};
    },
    read(sh, args, getIn, input) {
      let raw = false;
      const names = [];
      for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (a === '-r') raw = true;
        else if (a === '-p') i++;
        else if (/^-[rs]+$/.test(a)) raw = raw || a.includes('r');
        else if (a[0] === '-') return { err: `bash: read: ${a}: the practice terminal supports read -r and -p\n`, code: 2 };
        else names.push(a);
      }
      if (!input || input.pos >= input.s.length) { (names.length ? names : ['REPLY']).forEach((n) => { sh.vars[n] = ''; }); return { code: 1 }; }
      const s = input.s;
      let text = '', eof = false;
      for (;;) {
        const nl = s.indexOf('\n', input.pos);
        let part;
        if (nl < 0) { part = s.slice(input.pos); input.pos = s.length; eof = true; } else { part = s.slice(input.pos, nl); input.pos = nl + 1; }
        if (!raw && /(^|[^\\])(\\\\)*\\$/.test(part) && !eof) { text += part.slice(0, -1); continue; }
        text += part;
        break;
      }
      if (!raw) text = text.replace(/\\(.)/g, '$1');
      if (!names.length) { sh.vars.REPLY = text; return { code: eof ? 1 : 0 }; }
      const ifs = sh.vars.IFS == null ? ' \t\n' : sh.vars.IFS;
      const isWs = (c) => ifs.includes(c) && ' \t\n'.includes(c);
      const isDelim = (c) => ifs.includes(c);
      let pos = 0;
      const skipWs = () => { while (pos < text.length && isWs(text[pos])) pos++; };
      skipWs();
      names.forEach((name, k) => {
        if (k === names.length - 1) {
          let rest = text.slice(pos);
          let e = rest.length;
          while (e > 0 && isWs(rest[e - 1])) e--;
          rest = rest.slice(0, e);
          // A single trailing non-blank delimiter is dropped when it ends the last field.
          if (rest.length && isDelim(rest[rest.length - 1]) && !isWs(rest[rest.length - 1])) {
            const body = rest.slice(0, -1);
            if (![...body].some((c) => isDelim(c) && !isWs(c))) rest = body;
          }
          sh.vars[name] = rest;
          return;
        }
        let v = '';
        while (pos < text.length && !isDelim(text[pos])) v += text[pos++];
        sh.vars[name] = v;
        skipWs();
        if (pos < text.length && isDelim(text[pos]) && !isWs(text[pos])) { pos++; skipWs(); }
      });
      return { code: eof ? 1 : 0 };
    },
    set(sh, args) {
      for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (a === '--') { sh.args = args.slice(i + 1); return {}; }
        if (/^[-+][a-zA-Z]+$/.test(a)) {
          const on = a[0] === '-';
          for (const c of a.slice(1)) {
            if (c === 'e') sh.opts.e = on;
            else if (c === 'u') sh.opts.u = on;
            else if (c === 'x' || c === 'v') { /* tracing is not shown in the practice terminal */ }
            else if (c === 'o') {
              const name = args[++i];
              if (name === 'pipefail') sh.opts.pipefail = on; else if (name === 'errexit') sh.opts.e = on; else if (name === 'nounset') sh.opts.u = on;
              else return { err: `bash: set: ${name == null ? '-o' : name}: invalid option name\n`, code: 2 };
            } else return { err: `bash: set: -${c}: invalid option\n`, code: 2 };
          }
          continue;
        }
        sh.args = args.slice(i); return {};
      }
      return {};
    },
    shift(sh, args) {
      const n = args[0] == null ? 1 : parseInt(args[0], 10);
      if (!(n >= 0)) return { err: `bash: shift: ${args[0]}: numeric argument required\n`, code: 1 };
      if (n > sh.args.length) return { code: 1 };
      sh.args = sh.args.slice(n); return {};
    },
    exit(sh, args) {
      if (args[0] != null && !/^-?\d+$/.test(args[0])) throw flow('exit', 2, { err: `bash: exit: ${args[0]}: numeric argument required\n` });
      throw flow('exit', args[0] == null ? sh.status : ((parseInt(args[0], 10) % 256) + 256) % 256);
    },
    return(sh, args) {
      if (!sh.funcDepth && !sh.sourcing) return { err: "bash: return: can only `return' from a function or sourced script\n", code: 1 };
      if (args[0] != null && !/^-?\d+$/.test(args[0])) throw flow('return', 2, { err: `bash: return: ${args[0]}: numeric argument required\n` });
      throw flow('return', args[0] == null ? sh.status : ((parseInt(args[0], 10) % 256) + 256) % 256);
    },
    break(sh, args) { if (!sh.loopDepth) return {}; throw flow('break', 0, { n: args[0] ? Math.max(1, parseInt(args[0], 10) || 1) : 1 }); },
    continue(sh, args) { if (!sh.loopDepth) return {}; throw flow('continue', 0, { n: args[0] ? Math.max(1, parseInt(args[0], 10) || 1) : 1 }); },
    source: (sh, args, getIn, input) => sourceFile(sh, args, input),
    '.': (sh, args, getIn, input) => sourceFile(sh, args, input),
    eval: (sh, args, getIn, input) => runSource(sh, args.join(' '), null, input),
    test: (sh, args) => testCmd(sh, args, false),
    '[': (sh, args) => testCmd(sh, args, true),
    ':': () => ({}),
    true: () => ({}),
    false: () => ({ code: 1 }),
    bash: (sh, args, getIn, input) => runScriptFile(sh, args[0], args.slice(1), 'bash', input),
    sh: (sh, args, getIn, input) => runScriptFile(sh, args[0], args.slice(1), 'sh', input),
    git: (sh, args) => gitCmd(sh, args),
  };

  function parseSed(src, ere) {
    const cmds = [];
    let i = 0;
    const ws = () => { while (i < src.length && /[ \t]/.test(src[i])) i++; };
    const readDelimited = (d) => {
      let s = '';
      while (i < src.length && src[i] !== d) {
        if (src[i] === '\\' && i + 1 < src.length) { if (src[i + 1] === d) { s += d === '/' ? '\\/' : d; i += 2; continue; } s += src[i] + src[i + 1]; i += 2; continue; }
        if (src[i] === '\n') throw new Error(`-e expression #1, char ${i + 1}: unterminated \`s' command`);
        s += src[i++];
      }
      if (i >= src.length) throw new Error(`-e expression #1, char ${i}: unterminated \`s' command`);
      i++;
      return s;
    };
    const addr = () => {
      if (/\d/.test(src[i])) { let n = ''; while (/\d/.test(src[i] || '')) n += src[i++]; return { n: +n }; }
      if (src[i] === '$') { i++; return { last: true }; }
      if (src[i] === '/') { i++; const re = readDelimited('/'); let fl = ''; if (src[i] === 'I') { fl = 'i'; i++; } return { re: bre(re.replace(/\\\//g, '/'), fl === 'i', ere) }; }
      return null;
    };
    while (i < src.length) {
      while (i < src.length && /[\s;]/.test(src[i])) i++;
      if (i >= src.length) break;
      if (src[i] === '#') { while (i < src.length && src[i] !== '\n') i++; continue; }
      const c = { a1: addr(), a2: null, neg: false, active: false };
      if (c.a1 && src[i] === ',') { i++; c.a2 = addr(); if (!c.a2) throw new Error(`-e expression #1, char ${i}: unexpected \`,'`); }
      ws();
      if (src[i] === '!') { c.neg = true; i++; ws(); }
      const op = src[i++];
      if (op === 's') {
        const d = src[i++];
        if (!d || d === '\n' || d === '\\') throw new Error(`-e expression #1, char ${i}: unterminated \`s' command`);
        const re = readDelimited(d), rep = readDelimited(d);
        let fl = '';
        while (i < src.length && /[gpIi0-9]/.test(src[i])) fl += src[i++];
        const nth = (fl.match(/\d+/) || [0])[0];
        c.op = 's'; c.re = bre(d === '/' ? re.replace(/\\\//g, '/') : re, /[Ii]/.test(fl), ere); c.rep = rep; c.g = fl.includes('g'); c.p = fl.includes('p'); c.nth = +nth || 1;
      } else if ('dpq=nN'.includes(op) && op) {
        c.op = op;
        if (op === 'q') { ws(); let n = ''; while (/\d/.test(src[i] || '')) n += src[i++]; c.code = n ? +n : 0; }
        if (op === 'N' || op === 'n') throw new Error(`the practice terminal does not support the sed \`${op}' command`);
      } else if (op === 'a' || op === 'i' || op === 'c') {
        if (src[i] === '\\') { i++; if (src[i] === '\n') i++; }
        ws();
        let t = '';
        while (i < src.length && src[i] !== '\n') { if (src[i] === '\\' && i + 1 < src.length) { t += src[i + 1] === 'n' ? '\n' : src[i + 1]; i += 2; continue; } t += src[i++]; }
        c.op = op; c.text = t;
      } else if (op === 'y') {
        const d = src[i++];
        const a = readDelimited(d), b = readDelimited(d);
        if ([...a].length !== [...b].length) throw new Error("-e expression #1: strings for `y' command are different lengths");
        c.op = 'y'; c.map = new Map([...a].map((ch, k) => [ch, [...b][k]]));
      } else throw new Error(`-e expression #1, char ${i}: unknown command: \`${op}'`);
      ws();
      if (i < src.length && !/[;\n}]/.test(src[i])) throw new Error(`-e expression #1, char ${i + 1}: extra characters after command`);
      cmds.push(c);
    }
    return cmds;
  }
  function sedReplace(text, c) {
    const g = new RegExp(c.re.source, c.re.flags + 'g');
    let count = 0, done = false;
    const res = text.replace(g, (...m) => {
      const groups = m.slice(0, -2);
      count++;
      if (done || (!c.g && count !== c.nth) || (c.g && count < c.nth)) return groups[0];
      if (!c.g) done = true;
      return c.rep.replace(/\\(\d)|\\n|\\t|\\(.)|&/g, (r, d, other) => (d != null ? groups[+d] || '' : r === '\\n' ? '\n' : r === '\\t' ? '\t' : other != null ? other : groups[0]));
    });
    return { text: res, changed: count >= c.nth };
  }
  function runSed(prog, input, quiet) {
    let out = '';
    for (const c of prog) c.active = false;
    const am = (a, ln, text, last) => (a.n != null ? ln === a.n : a.last ? last : a.re.test(text));
    const matches = (c, ln, text, last) => {
      let hit;
      if (!c.a1) hit = true;
      else if (!c.a2) hit = am(c.a1, ln, text, last);
      else if (!c.active) {
        hit = am(c.a1, ln, text, last);
        if (hit) { c.active = !(c.a2.n != null && c.a2.n <= ln) && !(c.a2.last && last); c.rangeStart = ln; }
      } else {
        hit = true;
        if (c.a2.n != null ? ln >= c.a2.n : c.a2.last ? last : c.a2.re.test(text)) c.active = false;
      }
      return hit !== c.neg;
    };
    for (let k = 0; k < input.length; k++) {
      let ps = input[k];
      const ln = k + 1, last = k === input.length - 1;
      let deleted = false, after = '';
      let quit = null;
      for (const c of prog) {
        if (!matches(c, ln, ps, last)) continue;
        if (c.op === 's') { const r = sedReplace(ps, c); ps = r.text; if (r.changed && c.p) out += ps + '\n'; }
        else if (c.op === 'd') { deleted = true; break; }
        else if (c.op === 'p') out += ps + '\n';
        else if (c.op === '=') out += ln + '\n';
        else if (c.op === 'q') { quit = c.code; break; }
        else if (c.op === 'a') after += c.text + '\n';
        else if (c.op === 'i') out += c.text + '\n';
        else if (c.op === 'c') { if (!c.a2 || !c.active) out += c.text + '\n'; deleted = true; break; }
        else if (c.op === 'y') ps = [...ps].map((ch) => (c.map.has(ch) ? c.map.get(ch) : ch)).join('');
      }
      if (!deleted && !quiet) out += ps + '\n';
      out += after;
      if (quit != null) return { out, code: quit };
    }
    return { out };
  }

  function testCmd(sh, args, bracket) {
    const name = bracket ? '[' : 'test';
    if (bracket) { if (args[args.length - 1] !== ']') return { err: "bash: [: missing `]'\n", code: 2 }; args = args.slice(0, -1); }
    try { return { code: evalTest(sh, args) ? 0 : 1 }; } catch (e) { return { err: `bash: ${name}: ${e.message}\n`, code: 2 }; }
  }
  const UNARY = ['-e', '-f', '-d', '-s', '-z', '-n', '-x', '-r', '-w', '-L', '-h'];
  const BINARY = ['=', '==', '!=', '<', '>', '-eq', '-ne', '-lt', '-le', '-gt', '-ge'];
  function evalTest(sh, a) {
    const int = (v) => { if (!/^\s*[+-]?\d+\s*$/.test(v)) throw new Error(`${v}: integer expression expected`); return parseInt(v, 10); };
    const unary = (op, v) => {
      const p = norm(sh, v), node = v === '' ? null : sh.fs.get(p);
      switch (op) {
        case '-e': return !!node; case '-f': return !!node && !node.dir; case '-d': return !!node && !!node.dir;
        case '-s': return !!node && (node.dir || node.data !== ''); case '-z': return v === ''; case '-n': return v !== '';
        case '-x': return !!node && !!(node.mode & 0o100); case '-r': return !!node && !!(node.mode & 0o400); case '-w': return !!node && !!(node.mode & 0o200);
        case '-L': case '-h': return false;
      }
      throw new Error(`${op}: unary operator expected`);
    };
    const binary = (x, op, y) => {
      switch (op) {
        case '=': case '==': return x === y; case '!=': return x !== y; case '<': return x < y; case '>': return x > y;
        case '-eq': return int(x) === int(y); case '-ne': return int(x) !== int(y); case '-lt': return int(x) < int(y);
        case '-le': return int(x) <= int(y); case '-gt': return int(x) > int(y); case '-ge': return int(x) >= int(y);
      }
      throw new Error(`${op}: binary operator expected`);
    };
    const n = a.length;
    if (n === 0) return false;
    if (n === 1) return a[0] !== '';
    if (n === 2) { if (a[0] === '!') return a[1] === ''; if (UNARY.includes(a[0])) return unary(a[0], a[1]); throw new Error(`${a[0]}: unary operator expected`); }
    if (n === 3) {
      if (BINARY.includes(a[1])) return binary(a[0], a[1], a[2]);
      if (a[1] === '-a') return a[0] !== '' && a[2] !== '';
      if (a[1] === '-o') return a[0] !== '' || a[2] !== '';
      if (a[0] === '!') return !evalTest(sh, a.slice(1));
      if (a[0] === '(' && a[2] === ')') return a[1] !== '';
      throw new Error(`${a[1]}: binary operator expected`);
    }
    if (n === 4 && a[0] === '!') return !evalTest(sh, a.slice(1));
    if (n === 4 && a[0] === '(' && a[3] === ')') return evalTest(sh, a.slice(1, 3));
    let p = 0;
    const orE = () => { let v = andE(); while (a[p] === '-o') { p++; const w = andE(); v = v || w; } return v; };
    const andE = () => { let v = notE(); while (a[p] === '-a') { p++; const w = notE(); v = v && w; } return v; };
    const notE = () => { if (a[p] === '!') { p++; return !notE(); } return prim(); };
    const prim = () => {
      if (a[p] === '(') { p++; const v = orE(); if (a[p++] !== ')') throw new Error("`)' expected"); return v; }
      if (UNARY.includes(a[p]) && p + 1 < n) { const op = a[p], v = a[p + 1]; p += 2; return unary(op, v); }
      if (p + 2 < n + 1 && BINARY.includes(a[p + 1])) { const x = a[p], op = a[p + 1], y = a[p + 2]; p += 3; return binary(x, op, y); }
      if (p >= n) throw new Error('argument expected');
      return a[p++] !== '';
    };
    const v = orE();
    if (p < n) throw new Error('too many arguments');
    return v;
  }

  function headTail(sh, args, stdin, name) {
    const [f, files] = flags(args, ['n', 'n:', 'q']);
    const spec = f.n != null ? String(f.n) : '10';
    const fromStart = name === 'tail' && spec.startsWith('+');
    const n = parseInt(spec, 10);
    if (Number.isNaN(n)) return { err: `${name}: invalid number of lines: ${q(f.n)}\n`, code: 1 };
    let out = '', err = '', code = 0;
    const rs = readInputs(sh, files, stdin, name);
    rs.forEach((r, i) => {
      if (r.err) { err += `${name}: cannot open ${q(r.name)} for reading: ${r.err.endsWith('Is a directory') ? 'Is a directory' : 'No such file or directory'}\n`; code = 1; return; }
      if (rs.length > 1 && !f.q) out += (i ? '\n' : '') + `==> ${r.name} <==\n`;
      const ls = lines(r.data);
      const keepNoNl = !r.data.endsWith('\n') && r.data !== '';
      let pick;
      if (name === 'head') pick = n >= 0 ? ls.slice(0, n) : ls.slice(0, Math.max(0, ls.length + n));
      else pick = fromStart ? ls.slice(Math.max(0, n - 1)) : n ? ls.slice(-Math.abs(n)) : [];
      let text = joinLines(pick);
      if (keepNoNl && pick.length && pick[pick.length - 1] === ls[ls.length - 1] && (name === 'tail' || pick.length === ls.length)) text = text.slice(0, -1);
      out += text;
    });
    return { out, err, code };
  }

  /* ---------- running things ---------- */
  const saveState = (sh) => ({ cwd: sh.cwd, vars: { ...sh.vars }, exported: new Set(sh.exported), funcs: { ...sh.funcs }, args: sh.args, argv0: sh.argv0, opts: { ...sh.opts }, locals: sh.locals.map((m) => new Map(m)), noErrexit: sh.noErrexit, funcDepth: sh.funcDepth, loopDepth: sh.loopDepth, sourcing: sh.sourcing, status: sh.status });
  function subshell(sh, fn) {
    const saved = saveState(sh);
    try { return fn(); } catch (e) { if (e && e.flow === 'exit') return { out: e.out || '', err: e.err || '', code: e.code }; throw e; } finally { const st = sh.status; Object.assign(sh, saved); sh.status = st; }
  }
  function runScriptFile(sh, file, args, how, input) {
    if (!file) return { err: `${how}: reading scripts from standard input is not supported here\n`, code: 2 };
    const p = norm(sh, file);
    if (!isFile(sh, p)) return { err: `${how}: ${file}: No such file or directory\n`, code: 127 };
    const src = sh.fs.get(p).data;
    // A script runs in a child shell: it sees only exported variables, and its cd and variables do not leak back.
    const saved = saveState(sh);
    const vars = {};
    for (const k of sh.exported) if (sh.vars[k] != null) vars[k] = sh.vars[k];
    Object.assign(sh, { vars, funcs: {}, args, argv0: file, opts: { e: false, u: false, pipefail: false }, locals: [], noErrexit: 0, funcDepth: 0, loopDepth: 0, sourcing: false, status: 0, exported: new Set(sh.exported) });
    try { return runSource(sh, src, null, input); } catch (e) {
      if (e && e.flow === 'fatal') throw e;
      if (e && e.flow) return { out: e.out || '', err: e.err || '', code: e.code };
      return { out: '', err: `${file}: ${e.message}\n`, code: 2 };
    } finally { Object.assign(sh, saved); }
  }
  function sourceFile(sh, args, input) {
    if (!args[0]) return { err: 'bash: source: filename argument required\n', code: 2 };
    const p = norm(sh, args[0]);
    if (!isFile(sh, p)) return { err: `bash: ${args[0]}: No such file or directory\n`, code: 1 };
    const savedArgs = sh.args, savedSourcing = sh.sourcing;
    if (args.length > 1) sh.args = args.slice(1);
    sh.sourcing = true;
    try { return runSource(sh, sh.fs.get(p).data, null, input); } catch (e) { if (e && e.flow === 'return') return { out: e.out || '', err: e.err || '', code: e.code }; throw e; } finally { sh.sourcing = savedSourcing; if (args.length > 1) sh.args = savedArgs; }
  }
  function callFunction(sh, name, args, input) {
    if (sh.funcDepth >= 200) throw flow('fatal', 1, { message: `${name}: maximum function nesting level exceeded (200)` });
    const body = sh.funcs[name], savedArgs = sh.args;
    sh.args = args; sh.locals.push(new Map()); sh.funcDepth++;
    try { return runCmd(sh, body, input); } catch (e) { if (e && e.flow === 'return') return { out: e.out || '', err: e.err || '', code: e.code }; throw e; } finally {
      sh.funcDepth--;
      const frame = sh.locals.pop();
      for (const [k, v] of frame) { if (v === undefined) delete sh.vars[k]; else sh.vars[k] = v; }
      sh.args = savedArgs;
    }
  }
  // Runs a command that is already expanded into fields: a function, a built-in command or a script.
  function execFields(sh, fields, input, external) {
    const name = fields[0], args = fields.slice(1);
    const getIn = () => { if (!input) return ''; const t = input.s.slice(input.pos); input.pos = input.s.length; return t; };
    if (!external && Object.prototype.hasOwnProperty.call(sh.funcs, name)) return callFunction(sh, name, args, input);
    const fn = Object.prototype.hasOwnProperty.call(CMDS, name) ? CMDS[name] : null;
    if (fn) {
      try { const r = fn(sh, args, getIn, input) || {}; return { out: r.out || '', err: r.err || '', code: r.code || 0 }; } catch (e) { if (e && e.flow) throw e; return { out: '', err: `${name}: ${e.message}\n`, code: e.code || 1 }; }
    }
    let path = null;
    if (name.includes('/')) path = norm(sh, name);
    else if (name) for (const dir of String(sh.vars.PATH || '').split(':')) { if (!dir) continue; const p = join(norm(sh, dir), name); if (isFile(sh, p) && sh.fs.get(p).mode & 0o100) { path = p; break; } }
    if (!path) return { out: '', err: `${name}: command not found\n`, code: 127 };
    if (!sh.fs.has(path)) return { out: '', err: `bash: ${name}: No such file or directory\n`, code: 127 };
    if (isDir(sh, path)) return { out: '', err: `bash: ${name}: Is a directory\n`, code: 126 };
    if (!(sh.fs.get(path).mode & 0o100)) return { out: '', err: `bash: ${name}: Permission denied\n`, code: 126 };
    return runScriptFile(sh, path, args, 'bash', input);
  }
  function applyRedirs(sh, redirs, stdin) {
    const red = { input: stdin, outT: null, errT: null };
    for (const r of redirs) {
      if (r.op === 'noop') continue;
      if (r.op === '2>&1') { red.errT = red.outT || 'stdout'; continue; }
      if (r.op === '>&2') { red.outT = red.errT || 'stderr'; continue; }
      if (r.op === '<<') { red.input = { s: r.quoted ? r.body : joinPieces(expandText(sh, r.body, 'heredoc')), pos: 0 }; continue; }
      if (r.op === '<<<') { red.input = { s: expandOne(sh, r.w) + '\n', pos: 0 }; continue; }
      const fl = expandWord(sh, r.w);
      if (fl.length !== 1) return { error: `bash: ${wordText(r.w)}: ambiguous redirect\n` };
      const target = fl[0];
      if (r.op === '<') {
        if (target === '/dev/null') { red.input = { s: '', pos: 0 }; continue; }
        const p = norm(sh, target);
        if (!isFile(sh, p)) return { error: `bash: ${target}: ${isDir(sh, p) ? 'Is a directory' : 'No such file or directory'}\n` };
        red.input = { s: sh.fs.get(p).data, pos: 0 };
        continue;
      }
      let t;
      if (target === '/dev/null') t = { null: true };
      else {
        const p = norm(sh, target);
        if (isDir(sh, p)) return { error: `bash: ${target}: Is a directory\n` };
        if (!isDir(sh, parent(p))) return { error: `bash: ${target}: No such file or directory\n` };
        if (r.op === '>' || r.op === '2>' || !sh.fs.has(p)) writeFile(sh, p, '', false);
        t = { path: p };
      }
      if (r.op === '>' || r.op === '>>') red.outT = t; else red.errT = t;
    }
    return red;
  }
  function deliver(sh, res, red) {
    let out = '', err = '';
    const send = (t, data, isOut) => {
      if (!data) return;
      if (t == null) { if (isOut) out += data; else err += data; }
      else if (t === 'stdout') out += data;
      else if (t === 'stderr') err += data;
      else if (t.null) { /* /dev/null */ }
      else { const node = sh.fs.get(t.path); if (node && !node.dir) node.data += data; else if (!node && isDir(sh, parent(t.path))) sh.fs.set(t.path, { data, mode: 0o644 }); }
    };
    // Errors first: a command's complaints usually come before its results (as with ls).
    send(red.errT, res.err, false);
    send(red.outT, res.out, true);
    return { out, err, code: res.code || 0 };
  }
  const carryRedir = (sh, e, red) => { const d = deliver(sh, { out: e.out || '', err: e.err || '', code: e.code }, red); e.out = d.out; e.err = d.err; return e; };
  const isAssignWord = (w) => w.length && w[0].q === 0 && /^[A-Za-z_]\w*\+?=/.test(w[0].t);
  function expandAssign(sh, w) {
    const i = w[0].t.indexOf('=');
    let name = w[0].t.slice(0, i);
    const value = expandOne(sh, [{ t: w[0].t.slice(i + 1), q: 0 }, ...w.slice(1)]);
    const append = name.endsWith('+');
    if (append) name = name.slice(0, -1);
    return [name, append ? (sh.vars[name] || '') + value : value];
  }
  const MAX_STEPS = 20000;
  function runSimple(sh, cmd, stdin) {
    const savedPending = sh.pendingErr;
    sh.pendingErr = '';
    let k = 0;
    while (k < cmd.words.length && isAssignWord(cmd.words[k])) k++;
    const assigns = cmd.words.slice(0, k), rest = cmd.words.slice(k);
    // An expansion error (bad substitution, arithmetic error) stops a non-interactive shell, as in bash -c.
    const fail = (e) => { const pending = sh.pendingErr; sh.pendingErr = savedPending; if (e && e.flow) { e.err = pending + (e.err || ''); throw e; } throw flow('exit', 1, { err: pending + `bash: ${e.message}\n` }); };
    let fields = [];
    sh.lastSubst = null;
    try {
      if (rest.length) {
        fields = expandWord(sh, rest[0]);
        const decl = ['local', 'export', 'readonly', 'declare'].includes(fields[0]);
        for (const w of rest.slice(1)) { if (decl && isAssignWord(w)) { const [n, v] = expandAssign(sh, w); fields.push(n + '=' + v); } else fields.push(...expandWord(sh, w)); }
      }
    } catch (e) { return fail(e); }
    if (!fields.length) {
      try { for (const w of assigns) { const [n, v] = expandAssign(sh, w); sh.vars[n] = v; } } catch (e) { return fail(e); }
      let red;
      try { red = applyRedirs(sh, cmd.redirs, stdin); } catch (e) { return fail(e); }
      const pending = sh.pendingErr; sh.pendingErr = savedPending;
      if (red.error) return { out: '', err: pending + red.error, code: 1 };
      return deliver(sh, { out: '', err: pending, code: sh.lastSubst != null ? sh.lastSubst : 0 }, red);
    }
    const saved = {}, added = [];
    try {
      for (const w of assigns) { const [n, v] = expandAssign(sh, w); if (!(n in saved)) saved[n] = sh.vars[n]; sh.vars[n] = v; if (!sh.exported.has(n)) { sh.exported.add(n); added.push(n); } }
    } catch (e) { return fail(e); }
    let red;
    try {
      try { red = applyRedirs(sh, cmd.redirs, stdin); } catch (e) { return fail(e); }
      const pending = sh.pendingErr; sh.pendingErr = savedPending;
      if (red.error) return { out: '', err: pending + red.error, code: 1 };
      let res;
      try { res = execFields(sh, fields, red.input); } catch (e) { if (e && e.flow && e.flow !== 'fatal') { e.err = pending + (e.err || ''); throw carryRedir(sh, e, red); } throw e; }
      return deliver(sh, { out: res.out, err: pending + res.err, code: res.code }, red);
    } finally {
      for (const n of Object.keys(saved)) { if (saved[n] === undefined) delete sh.vars[n]; else sh.vars[n] = saved[n]; }
      for (const n of added) sh.exported.delete(n);
    }
  }
  function runCmd(sh, cmd, stdin) {
    if (++sh.steps > MAX_STEPS) throw flow('fatal', 1, { message: 'too many steps: is there a loop that never ends?' });
    if (!cmd.compound) return runSimple(sh, cmd, stdin);
    if (!cmd.redirs.length) return runCompound(sh, cmd.compound, stdin);
    let red;
    try { red = applyRedirs(sh, cmd.redirs, stdin); } catch (e) { if (e && e.flow) throw e; return { out: '', err: `bash: ${e.message}\n`, code: 1 }; }
    if (red.error) return { out: '', err: red.error, code: 1 };
    try { return deliver(sh, runCompound(sh, cmd.compound, red.input), red); } catch (e) { if (e && e.flow && e.flow !== 'fatal') throw carryRedir(sh, e, red); throw e; }
  }
  const safely = (fn) => { try { return fn(); } catch (e) { if (e && e.flow) throw e; return { error: `bash: ${e.message}\n` }; } };
  function runLoopBody(sh, body, stdin, acc) {
    // Returns 'break', 'continue' or null; adds the body's output to acc.
    sh.loopDepth++;
    try { const b = runItems(sh, body, stdin); acc.out += b.out; acc.err += b.err; acc.code = b.code; return null; } catch (e) {
      if (e && (e.flow === 'break' || e.flow === 'continue')) {
        acc.out += e.out || ''; acc.err += e.err || '';
        if (e.n > 1) { e.n--; e.out = ''; e.err = ''; throw e; }
        return e.flow;
      }
      throw e;
    } finally { sh.loopDepth--; }
  }
  function runCompound(sh, node, stdin) {
    if (node.type === 'func') { sh.funcs[node.name] = node.body; return { out: '', err: '', code: 0 }; }
    if (node.type === 'arith') { const r = safely(() => ({ v: arith(sh, node.expr) })); if (r.error) return { out: '', err: r.error, code: 1 }; return { out: '', err: '', code: r.v !== 0 ? 0 : 1 }; }
    if (node.type === 'group') return runItems(sh, node.body, stdin);
    if (node.type === 'sub') return subshell(sh, () => runItems(sh, node.body, stdin));
    const acc = { out: '', err: '', code: 0 };
    const cond = (items) => { sh.noErrexit++; try { const c = runItems(sh, items, stdin); acc.out += c.out; acc.err += c.err; return c.code; } finally { sh.noErrexit--; } };
    try {
      if (node.type === 'if') {
        for (const cl of node.clauses) {
          if (cond(cl.cond) === 0) { const b = runItems(sh, cl.body, stdin); return { out: acc.out + b.out, err: acc.err + b.err, code: b.code }; }
        }
        if (node.else) { const b = runItems(sh, node.else, stdin); return { out: acc.out + b.out, err: acc.err + b.err, code: b.code }; }
        return { out: acc.out, err: acc.err, code: 0 };
      }
      if (node.type === 'while') {
        for (;;) {
          if (++sh.steps > MAX_STEPS) throw flow('fatal', 1, { message: 'too many steps: is there a loop that never ends?' });
          const c = cond(node.cond);
          if ((c === 0) === node.until) break;
          if (runLoopBody(sh, node.body, stdin, acc) === 'break') break;
        }
        return acc;
      }
      if (node.type === 'for') {
        let words;
        const r = safely(() => ({ words: node.words ? expandWords(sh, node.words) : sh.args.slice() }));
        if (r.error) return { out: '', err: r.error, code: 1 };
        words = r.words;
        for (const v of words) { sh.vars[node.name] = v; if (runLoopBody(sh, node.body, stdin, acc) === 'break') break; }
        return acc;
      }
      if (node.type === 'cfor') {
        const ar = (src) => { const r = safely(() => ({ v: src.trim() ? arith(sh, src) : 1 })); if (r.error) throw Object.assign(new Error(r.error), { shellErr: r.error }); return r.v; };
        try {
          ar(node.init);
          for (;;) {
            if (++sh.steps > MAX_STEPS) throw flow('fatal', 1, { message: 'too many steps: is there a loop that never ends?' });
            if (ar(node.test) === 0) break;
            if (runLoopBody(sh, node.body, stdin, acc) === 'break') break;
            ar(node.step);
          }
        } catch (e) { if (e && e.shellErr) return { out: acc.out, err: acc.err + e.shellErr, code: 1 }; throw e; }
        return acc;
      }
    } catch (e) { throw carry(e, acc.out, acc.err); }
    throw new Error('unknown command');
  }
  function runPipeline(sh, st, stdin) {
    let r;
    if (st.pipe.length === 1) r = runCmd(sh, st.pipe[0], stdin);
    else {
      // Each part of a pipeline runs in its own subshell.
      let input = stdin, err = '', last = null;
      const codes = [];
      for (const c of st.pipe) { last = subshell(sh, () => runCmd(sh, c, input)); err += last.err; input = { s: last.out, pos: 0 }; codes.push(last.code); }
      let code = last.code;
      if (sh.opts.pipefail) { const bad = codes.filter((x) => x !== 0); code = bad.length ? bad[bad.length - 1] : 0; }
      r = { out: last.out, err, code };
    }
    return st.neg ? { ...r, code: r.code === 0 ? 1 : 0 } : r;
  }
  function runChain(sh, item, stdin) {
    let out = '', err = '', code = 0, last = -1;
    const chain = item.chain;
    for (let k = 0; k < chain.length; k++) {
      const { node, op } = chain[k];
      if (op === '&&' && code !== 0) continue;
      if (op === '||' && code === 0) continue;
      const guarded = k < chain.length - 1;
      if (guarded) sh.noErrexit++;
      let r;
      try { r = runPipeline(sh, node, stdin); } catch (e) { throw carry(e, out, err); } finally { if (guarded) sh.noErrexit--; }
      out += r.out; err += r.err; code = r.code; sh.status = code; last = k;
    }
    // set -e: stop when the chain fails on its last command (not after && or ||, and not negated with !).
    if (code !== 0 && sh.opts.e && !sh.noErrexit && last === chain.length - 1 && !chain[last].node.neg) throw flow('exit', code, { out, err });
    return { out, err, code };
  }
  function runItems(sh, items, stdin) {
    let out = '', err = '', code = 0;
    for (const it of items) {
      let r;
      try { r = runChain(sh, it, stdin); } catch (e) { throw carry(e, out, err); }
      out += r.out; err += r.err; code = r.code;
    }
    return { out, err, code };
  }
  // Runs source text. With `transcript` (an array), records each top-level command and what it printed.
  function runSource(sh, src, transcript, stdin) {
    const items = parse(tokenize(src));
    const srcLines = src.split('\n');
    let out = '', err = '', code = 0;
    const record = (it, o, e) => {
      if (!transcript) return;
      const prev = transcript[transcript.length - 1];
      // Several commands on one line (a; b) show as that one line.
      if (prev && prev.startLine === it.startLine) { prev.out += o; prev.err += e; prev.endLine = Math.max(prev.endLine, it.endLine); }
      else transcript.push({ cmd: '', startLine: it.startLine, endLine: it.endLine, out: o, err: e });
    };
    try {
      for (const it of items) {
        let r;
        try { r = runChain(sh, it, stdin); } catch (e) { if (e && e.flow && e.flow !== 'fatal') record(it, e.out || '', e.err || ''); throw carry(e, out, err); }
        out += r.out; err += r.err; code = r.code;
        record(it, r.out, r.err);
      }
    } finally {
      if (transcript) transcript.forEach((x) => { x.cmd = srcLines.slice(x.startLine - 1, x.endLine).join('\n').trim(); });
    }
    return { out, err, code };
  }

  /* ---------- Git ---------- */
  // A practice Git: repositories live in sh.repos keyed by their folder, and the working tree is the
  // simulated filesystem itself. Object ids are real SHA-1 hashes of real Git objects, written with
  // the same fixed identity and clock that the checks use (Learner, 2026-01-05 10:00 UTC), so commit
  // ids, `git log`, `git diff` and `git stash` print what real Git prints for the same commands.
  // Supported: init clone status add rm mv commit log show diff branch switch checkout merge
  // restore reset revert cherry-pick rebase reflog stash tag describe remote fetch pull push clean
  // config rev-parse ls-files check-ignore. Interactive commands (add -p, rebase -i, an editor) and
  // conflicts outside `git merge` are not simulated; the terminal says so instead of guessing.
  const GIT_TIME = '1767607200 +0000', GIT_DATE = 'Mon Jan 5 10:00:00 2026 +0000';
  const utf8 = (s) => new TextEncoder().encode(s);
  function sha1(bytes) {
    const ml = bytes.length, words = new Uint32Array((((ml + 8) >> 6) + 1) * 16);
    for (let i = 0; i < ml; i++) words[i >> 2] |= bytes[i] << (24 - (i % 4) * 8);
    words[ml >> 2] |= 0x80 << (24 - (ml % 4) * 8);
    words[words.length - 1] = ml * 8; words[words.length - 2] = Math.floor(ml / 0x20000000);
    let h0 = 0x67452301, h1 = 0xefcdab89, h2 = 0x98badcfe, h3 = 0x10325476, h4 = 0xc3d2e1f0;
    const w = new Uint32Array(80);
    for (let off = 0; off < words.length; off += 16) {
      for (let i = 0; i < 16; i++) w[i] = words[off + i];
      for (let i = 16; i < 80; i++) { const x = w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16]; w[i] = (x << 1) | (x >>> 31); }
      let a = h0, b = h1, c = h2, d = h3, e = h4;
      for (let i = 0; i < 80; i++) {
        const f = i < 20 ? (b & c) | (~b & d) : i < 40 ? b ^ c ^ d : i < 60 ? (b & c) | (b & d) | (c & d) : b ^ c ^ d;
        const k = i < 20 ? 0x5a827999 : i < 40 ? 0x6ed9eba1 : i < 60 ? 0x8f1bbcdc : 0xca62c1d6;
        const t = (((a << 5) | (a >>> 27)) + f + e + k + w[i]) >>> 0;
        e = d; d = c; c = (b << 30) | (b >>> 2); b = a; a = t;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0; h4 = (h4 + e) >>> 0;
    }
    return [h0, h1, h2, h3, h4].map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }
  function objectId(type, body) {
    const head = utf8(`${type} ${body.length}\0`), all = new Uint8Array(head.length + body.length);
    all.set(head); all.set(body, head.length);
    return sha1(all);
  }
  const blobCache = new Map();
  function blobId(data) {
    if (!blobCache.has(data)) blobCache.set(data, objectId('blob', utf8(data)));
    return blobCache.get(data);
  }
  const hexBytes = (hex) => Uint8Array.from(hex.match(/../g).map((x) => parseInt(x, 16)));
  // tree: Map path -> contents. Builds the nested tree objects Git would write and returns the root id.
  function treeId(tree) {
    const rootDir = new Map();
    for (const [p, data] of tree) {
      const parts = p.split('/'); let d = rootDir;
      for (let i = 0; i < parts.length - 1; i++) { if (!d.has(parts[i] + '/')) d.set(parts[i] + '/', new Map()); d = d.get(parts[i] + '/'); }
      d.set(parts[parts.length - 1], data);
    }
    const write = (dir) => {
      // Git sorts entries by name, comparing a folder as if its name ended in "/".
      const names = [...dir.keys()].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
      const chunks = [];
      for (const n of names) {
        const isDir = n.endsWith('/'), name = isDir ? n.slice(0, -1) : n;
        const id = isDir ? write(dir.get(n)) : blobId(dir.get(n));
        chunks.push(utf8(`${isDir ? '40000' : '100644'} ${name}\0`), hexBytes(id));
      }
      const body = new Uint8Array(chunks.reduce((s, c) => s + c.length, 0));
      let o = 0; for (const c of chunks) { body.set(c, o); o += c.length; }
      return objectId('tree', body);
    };
    return write(rootDir);
  }
  // Commit messages are cleaned like `git commit -m` does: trailing spaces and blank lines at either
  // end go, runs of blank lines become one, and the message ends with a newline.
  function cleanMessage(msg) {
    const lines = String(msg).split('\n').map((l) => l.replace(/\s+$/, ''));
    const out = [];
    for (const l of lines) { if (l === '' && (!out.length || out[out.length - 1] === '')) continue; out.push(l); }
    while (out.length && out[out.length - 1] === '') out.pop();
    return out.length ? out.join('\n') + '\n' : '';
  }
  const subjectOf = (msg) => msg.split('\n\n')[0].split('\n').map((l) => l.trim()).join(' ').trim();
  const bodyOf = (msg) => { const i = msg.indexOf('\n\n'); return i < 0 ? '' : msg.slice(i + 2); };
  function identity(sh, repo) {
    const g = sh.gitConfig || {}, c = repo.config;
    return { name: c['user.name'] || g['user.name'] || 'Learner', email: c['user.email'] || g['user.email'] || 'learner@example.com' };
  }
  function makeCommit(sh, repo, tree, parents, msg, author) {
    const who = identity(sh, repo), au = author || who;
    const text = `tree ${treeId(tree)}\n${parents.map((p) => `parent ${p}\n`).join('')}author ${au.name} <${au.email}> ${GIT_TIME}\ncommitter ${who.name} <${who.email}> ${GIT_TIME}\n\n${msg}`;
    const id = objectId('commit', utf8(text));
    repo.objects.set(id, { id, tree: new Map(tree), parents: parents.slice(), msg, author: au, committer: who });
    return id;
  }
  function makeTag(sh, repo, name, target, msg) {
    const who = identity(sh, repo);
    const text = `object ${target}\ntype commit\ntag ${name}\ntagger ${who.name} <${who.email}> ${GIT_TIME}\n\n${msg}`;
    return { commit: target, id: objectId('tag', utf8(text)), msg, tagger: who };
  }
  const short = (id) => id.slice(0, 7);

  /* ----- line diffs: a port of Git's xdiff (Myers and histogram, change compaction, merge) ----- */
  // Records are lines with their "\n"; a last line without one stays as it is.
  const splitRecs = (s) => (s ? s.match(/[^\n]*\n|[^\n]+$/g) : []);
  const bogosqrt = (n) => { let i = 1; for (; n > 0; n = Math.floor(n / 4)) i *= 2; return i; };
  function xPrepare(recs1, recs2, myers) {
    const cls = new Map(), len1 = [], len2 = [];
    const mk = (recs, pass) => {
      const ha = recs.map((l) => { let c = cls.get(l); if (c === undefined) { c = len1.length; cls.set(l, c); len1.push(0); len2.push(0); } (pass === 1 ? len1 : len2)[c]++; return c; });
      return { recs, ha, nrec: recs.length, chg: new Uint8Array(recs.length + 2), dstart: 0, dend: recs.length - 1, rindex: [], rha: [], nreff: 0 };
    };
    const x1 = mk(recs1, 1), x2 = mk(recs2, 2);
    if (myers) {
      // xdl_trim_ends
      let i = 0; const lim = Math.min(x1.nrec, x2.nrec);
      while (i < lim && x1.ha[i] === x2.ha[i]) i++;
      x1.dstart = x2.dstart = i;
      let j = 0; const lim2 = lim - i;
      while (j < lim2 && x1.ha[x1.nrec - 1 - j] === x2.ha[x2.nrec - 1 - j]) j++;
      x1.dend = x1.nrec - j - 1; x2.dend = x2.nrec - j - 1;
      // xdl_cleanup_records: lines with no match on the other side are marked changed up front.
      const dis = (x, counts) => { const mlim = Math.min(bogosqrt(x.nrec), 1024), d = new Int8Array(x.nrec + 1); for (let k = x.dstart; k <= x.dend; k++) { const nm = counts[x.ha[k]]; d[k] = nm === 0 ? 0 : nm >= mlim ? 2 : 1; } return d; };
      const mmatch = (d, k, s, e) => {
        if (k - s > 100) s = k - 100;
        if (e - k > 100) e = k + 100;
        let r, rdis0 = 0, rpdis0 = 1, rdis1 = 0, rpdis1 = 1;
        for (r = 1; k - r >= s; r++) { if (!d[k - r]) rdis0++; else if (d[k - r] === 2) rpdis0++; else break; }
        if (rdis0 === 0) return false;
        for (r = 1; k + r <= e; r++) { if (!d[k + r]) rdis1++; else if (d[k + r] === 2) rpdis1++; else break; }
        if (rdis1 === 0) return false;
        rdis1 += rdis0; rpdis1 += rpdis0;
        return rpdis1 * 4 < rpdis1 + rdis1;
      };
      for (const [x, d] of [[x1, dis(x1, len2)], [x2, dis(x2, len1)]]) {
        for (let k = x.dstart; k <= x.dend; k++) {
          if (d[k] === 1 || (d[k] === 2 && !mmatch(d, k, x.dstart, x.dend))) { x.rindex.push(k); x.rha.push(x.ha[k]); } else x.chg[k + 1] = 1;
        }
        x.nreff = x.rindex.length;
      }
    }
    return { x1, x2 };
  }
  function xMyers(x1, x2) {
    const ha1 = x1.rha, ha2 = x2.rha, ndiags = x1.nreff + x2.nreff + 3, base = x2.nreff + 1;
    const kvdf = new Array(ndiags + 2).fill(0), kvdb = new Array(ndiags + 2).fill(0);
    const F = (d) => base + d;
    const mxcost = Math.max(bogosqrt(ndiags), 256), SNAKE = 20, HEUR = 256, BIG = Number.MAX_SAFE_INTEGER;
    function split(off1, lim1, off2, lim2, needMin) {
      const dmin = off1 - lim2, dmax = lim1 - off2, fmid = off1 - off2, bmid = lim1 - lim2, odd = (fmid - bmid) & 1;
      let fmin = fmid, fmax = fmid, bmin = bmid, bmax = bmid;
      kvdf[F(fmid)] = off1; kvdb[F(bmid)] = lim1;
      for (let ec = 1; ; ec++) {
        let gotSnake = false, d, i1, i2, prev1;
        if (fmin > dmin) kvdf[F(--fmin - 1)] = -1; else ++fmin;
        if (fmax < dmax) kvdf[F(++fmax + 1)] = -1; else --fmax;
        for (d = fmax; d >= fmin; d -= 2) {
          i1 = kvdf[F(d - 1)] >= kvdf[F(d + 1)] ? kvdf[F(d - 1)] + 1 : kvdf[F(d + 1)];
          prev1 = i1; i2 = i1 - d;
          for (; i1 < lim1 && i2 < lim2 && ha1[i1] === ha2[i2]; i1++, i2++);
          if (i1 - prev1 > SNAKE) gotSnake = true;
          kvdf[F(d)] = i1;
          if (odd && bmin <= d && d <= bmax && kvdb[F(d)] <= i1) return { i1, i2, minLo: true, minHi: true };
        }
        if (bmin > dmin) kvdb[F(--bmin - 1)] = BIG; else ++bmin;
        if (bmax < dmax) kvdb[F(++bmax + 1)] = BIG; else --bmax;
        for (d = bmax; d >= bmin; d -= 2) {
          i1 = kvdb[F(d - 1)] < kvdb[F(d + 1)] ? kvdb[F(d - 1)] : kvdb[F(d + 1)] - 1;
          prev1 = i1; i2 = i1 - d;
          for (; i1 > off1 && i2 > off2 && ha1[i1 - 1] === ha2[i2 - 1]; i1--, i2--);
          if (prev1 - i1 > SNAKE) gotSnake = true;
          kvdb[F(d)] = i1;
          if (!odd && fmin <= d && d <= fmax && i1 <= kvdf[F(d)]) return { i1, i2, minLo: true, minHi: true };
        }
        if (needMin) continue;
        if (gotSnake && ec > HEUR) {
          let best = 0, spl = null;
          for (d = fmax; d >= fmin; d -= 2) {
            const dd = d > fmid ? d - fmid : fmid - d; i1 = kvdf[F(d)]; i2 = i1 - d;
            const v = (i1 - off1) + (i2 - off2) - dd;
            if (v > 4 * ec && v > best && off1 + SNAKE <= i1 && i1 < lim1 && off2 + SNAKE <= i2 && i2 < lim2) {
              for (let k = 1; ha1[i1 - k] === ha2[i2 - k]; k++) if (k === SNAKE) { best = v; spl = { i1, i2 }; break; }
            }
          }
          if (best > 0) return { ...spl, minLo: true, minHi: false };
          best = 0;
          for (d = bmax; d >= bmin; d -= 2) {
            const dd = d > bmid ? d - bmid : bmid - d; i1 = kvdb[F(d)]; i2 = i1 - d;
            const v = (lim1 - i1) + (lim2 - i2) - dd;
            if (v > 4 * ec && v > best && off1 < i1 && i1 <= lim1 - SNAKE && off2 < i2 && i2 <= lim2 - SNAKE) {
              for (let k = 0; ha1[i1 + k] === ha2[i2 + k]; k++) if (k === SNAKE - 1) { best = v; spl = { i1, i2 }; break; }
            }
          }
          if (best > 0) return { ...spl, minLo: false, minHi: true };
        }
        if (ec >= mxcost) {
          let fbest = -1, fbest1 = -1, bbest = BIG, bbest1 = BIG;
          for (d = fmax; d >= fmin; d -= 2) { i1 = Math.min(kvdf[F(d)], lim1); i2 = i1 - d; if (lim2 < i2) { i1 = lim2 + d; i2 = lim2; } if (fbest < i1 + i2) { fbest = i1 + i2; fbest1 = i1; } }
          for (d = bmax; d >= bmin; d -= 2) { i1 = Math.max(off1, kvdb[F(d)]); i2 = i1 - d; if (i2 < off2) { i1 = off2 + d; i2 = off2; } if (i1 + i2 < bbest) { bbest = i1 + i2; bbest1 = i1; } }
          if ((lim1 + lim2) - bbest < fbest - (off1 + off2)) return { i1: fbest1, i2: fbest - fbest1, minLo: true, minHi: false };
          return { i1: bbest1, i2: bbest - bbest1, minLo: false, minHi: true };
        }
      }
    }
    function cmp(off1, lim1, off2, lim2, needMin) {
      for (; off1 < lim1 && off2 < lim2 && ha1[off1] === ha2[off2]; off1++, off2++);
      for (; off1 < lim1 && off2 < lim2 && ha1[lim1 - 1] === ha2[lim2 - 1]; lim1--, lim2--);
      if (off1 === lim1) { for (; off2 < lim2; off2++) x2.chg[x2.rindex[off2] + 1] = 1; }
      else if (off2 === lim2) { for (; off1 < lim1; off1++) x1.chg[x1.rindex[off1] + 1] = 1; }
      else {
        const s = split(off1, lim1, off2, lim2, needMin);
        cmp(off1, s.i1, off2, s.i2, s.minLo);
        cmp(s.i1, lim1, s.i2, lim2, s.minHi);
      }
    }
    cmp(0, x1.nreff, 0, x2.nreff, false);
  }
  function xHistogram(x1, x2, line1, count1, line2, count2) {
    const eq = (s1, l1, s2, l2) => (s1 === 1 ? x1 : x2).ha[l1 - 1] === (s2 === 1 ? x1 : x2).ha[l2 - 1];
    for (;;) {
      if (count1 <= 0 && count2 <= 0) return;
      if (!count1) { while (count2--) x2.chg[line2++] = 1; return; }
      if (!count2) { while (count1--) x1.chg[line1++] = 1; return; }
      // find_lcs
      const end1 = line1 + count1 - 1, end2 = line2 + count2 - 1;
      const recOf = new Map(), next = new Map(), lineMap = new Map();
      for (let p = end1; p >= line1; p--) {
        const c = x1.ha[p - 1]; let rec = recOf.get(c);
        if (rec) { next.set(p, rec.ptr); rec.ptr = p; rec.cnt++; } else { rec = { ptr: p, cnt: 1 }; recOf.set(c, rec); next.set(p, 0); }
        lineMap.set(p, rec);
      }
      const lcs = { begin1: 0, end1: 0, begin2: 0, end2: 0 };
      let cnt = 65, hasCommon = false;
      for (let b = line2; b <= end2;) {
        let bNext = b + 1;
        const rec = recOf.get(x2.ha[b - 1]);
        if (rec) {
          if (rec.cnt > cnt) { hasCommon = hasCommon || eq(1, rec.ptr, 2, b); }
          else {
            let as = rec.ptr; hasCommon = true;
            for (;;) {
              let np = next.get(as), bs = b, ae = as, be = bs, rc = rec.cnt;
              while (line1 < as && line2 < bs && eq(1, as - 1, 2, bs - 1)) { as--; bs--; if (1 < rc) rc = Math.min(rc, lineMap.get(as).cnt); }
              while (ae < end1 && be < end2 && eq(1, ae + 1, 2, be + 1)) { ae++; be++; if (1 < rc) rc = Math.min(rc, lineMap.get(ae).cnt); }
              if (bNext <= be) bNext = be + 1;
              if (lcs.end1 - lcs.begin1 < ae - as || rc < cnt) { lcs.begin1 = as; lcs.begin2 = bs; lcs.end1 = ae; lcs.end2 = be; cnt = rc; }
              if (np === 0) break;
              let stop = false;
              while (np <= ae) { np = next.get(np); if (np === 0) { stop = true; break; } }
              if (stop) break;
              as = np;
            }
          }
        }
        b = bNext;
      }
      if (hasCommon && 64 < cnt) {
        // Too many repeats: Git falls back to Myers for this region.
        const sub1 = x1.recs.slice(line1 - 1, end1), sub2 = x2.recs.slice(line2 - 1, end2);
        const r = xDiff(sub1, sub2, 'myers', false);
        r.x1.chg.forEach((v, k) => { if (v && k >= 1 && k <= sub1.length) x1.chg[line1 - 1 + k] = 1; });
        r.x2.chg.forEach((v, k) => { if (v && k >= 1 && k <= sub2.length) x2.chg[line2 - 1 + k] = 1; });
        return;
      }
      if (lcs.begin1 === 0 && lcs.begin2 === 0) {
        while (count1--) x1.chg[line1++] = 1;
        while (count2--) x2.chg[line2++] = 1;
        return;
      }
      xHistogram(x1, x2, line1, lcs.begin1 - line1, line2, lcs.begin2 - line2);
      count1 = end1 - lcs.end1; line1 = lcs.end1 + 1;
      count2 = end2 - lcs.end2; line2 = lcs.end2 + 1;
    }
  }
  // xdl_change_compact: slide groups of changed lines to a canonical place (optionally with the
  // indent heuristic that `git diff` uses).
  function xCompact(xdf, xdfo, indentHeuristic) {
    const ch = (x, i) => x.chg[i + 1], set = (x, i, v) => { x.chg[i + 1] = v; };
    const g = { start: 0, end: 0 }, go = { start: 0, end: 0 };
    const init = (x, gg) => { gg.start = gg.end = 0; while (ch(x, gg.end)) gg.end++; };
    const next = (x, gg) => { if (gg.end === x.nrec) return true; gg.start = gg.end + 1; for (gg.end = gg.start; ch(x, gg.end); gg.end++); return false; };
    const prev = (x, gg) => { if (gg.start === 0) return true; gg.end = gg.start - 1; for (gg.start = gg.end; ch(x, gg.start - 1); gg.start--); return false; };
    const down = (x, gg) => { if (gg.end < x.nrec && x.ha[gg.start] === x.ha[gg.end]) { set(x, gg.start++, 0); set(x, gg.end++, 1); while (ch(x, gg.end)) gg.end++; return false; } return true; };
    const up = (x, gg) => { if (gg.start > 0 && x.ha[gg.start - 1] === x.ha[gg.end - 1]) { set(x, --gg.start, 1); set(x, --gg.end, 0); while (ch(x, gg.start - 1)) gg.start--; return false; } return true; };
    const indent = (rec) => { let r = 0; for (const c of rec) { if (!/\s/.test(c)) return r; if (c === ' ') r += 1; else if (c === '\t') r += 8 - (r % 8); if (r >= 200) return 200; } return -1; };
    const measure = (split) => {
      const m = {};
      if (split >= xdf.nrec) { m.eof = true; m.indent = -1; } else { m.eof = false; m.indent = indent(xdf.recs[split]); }
      m.preBlank = 0; m.preIndent = -1;
      for (let i = split - 1; i >= 0; i--) { m.preIndent = indent(xdf.recs[i]); if (m.preIndent !== -1) break; m.preBlank++; if (m.preBlank === 20) { m.preIndent = 0; break; } }
      m.postBlank = 0; m.postIndent = -1;
      for (let i = split + 1; i < xdf.nrec; i++) { m.postIndent = indent(xdf.recs[i]); if (m.postIndent !== -1) break; m.postBlank++; if (m.postBlank === 20) { m.postIndent = 0; break; } }
      return m;
    };
    const score = (m, s) => {
      if (m.preIndent === -1 && m.preBlank === 0) s.penalty += 1;
      if (m.eof) s.penalty += 21;
      const postBlank = m.indent === -1 ? 1 + m.postBlank : 0, totalBlank = m.preBlank + postBlank;
      s.penalty += -30 * totalBlank + 6 * postBlank;
      const ind = m.indent !== -1 ? m.indent : m.postIndent, any = totalBlank !== 0;
      s.eff += ind;
      if (ind === -1 || m.preIndent === -1) { /* nothing */ } else if (ind > m.preIndent) s.penalty += any ? 10 : -4;
      else if (ind === m.preIndent) { /* nothing */ } else if (m.postIndent !== -1 && m.postIndent > ind) s.penalty += any ? 17 : 24;
      else s.penalty += any ? 17 : 23;
    };
    const scoreCmp = (a, b) => 60 * ((a.eff > b.eff) - (a.eff < b.eff)) + (a.penalty - b.penalty);
    init(xdf, g); init(xdfo, go);
    for (;;) {
      if (g.end !== g.start) {
        let groupsize, earliestEnd, endMatching;
        do {
          groupsize = g.end - g.start; endMatching = -1;
          while (!up(xdf, g)) prev(xdfo, go);
          earliestEnd = g.end;
          if (go.end > go.start) endMatching = g.end;
          for (;;) { if (down(xdf, g)) break; next(xdfo, go); if (go.end > go.start) endMatching = g.end; }
        } while (groupsize !== g.end - g.start);
        if (g.end === earliestEnd) { /* cannot move */ }
        else if (endMatching !== -1) { while (go.end === go.start) { up(xdf, g); prev(xdfo, go); } }
        else if (indentHeuristic) {
          let shift = earliestEnd, bestShift = -1, best = null;
          if (g.end - groupsize - 1 > shift) shift = g.end - groupsize - 1;
          if (g.end - 100 > shift) shift = g.end - 100;
          for (; shift <= g.end; shift++) {
            const s = { eff: 0, penalty: 0 };
            score(measure(shift), s); score(measure(shift - groupsize), s);
            if (bestShift === -1 || scoreCmp(s, best) <= 0) { best = s; bestShift = shift; }
          }
          while (g.end > bestShift) { up(xdf, g); prev(xdfo, go); }
        }
      }
      if (next(xdf, g)) break;
      next(xdfo, go);
    }
  }
  // Runs a diff and returns the change list [{ i1, i2, chg1, chg2 }] plus the prepared files.
  function xDiff(recs1, recs2, alg, indentHeuristic) {
    const { x1, x2 } = xPrepare(recs1, recs2, alg === 'myers');
    if (alg === 'myers') xMyers(x1, x2); else xHistogram(x1, x2, 1, x1.nrec, 1, x2.nrec);
    xCompact(x1, x2, indentHeuristic); xCompact(x2, x1, indentHeuristic);
    const changes = [];
    for (let i1 = x1.nrec, i2 = x2.nrec; i1 >= 0 || i2 >= 0; i1--, i2--) {
      if (x1.chg[i1] || x2.chg[i2]) {
        const l1 = i1, l2 = i2;
        while (x1.chg[i1]) i1--;
        while (x2.chg[i2]) i2--;
        changes.unshift({ i1, i2, chg1: l1 - i1, chg2: l2 - i2 });
      }
    }
    return { changes, x1, x2 };
  }
  function lineStats(oldS, newS) {
    const { changes } = xDiff(splitRecs(oldS), splitRecs(newS), 'myers', true);
    return { del: changes.reduce((t, c) => t + c.chg1, 0), ins: changes.reduce((t, c) => t + c.chg2, 0) };
  }
  // The @@ hunks of `git diff` for one file (3 lines of context, function names in the headers).
  function unifiedHunks(oldS, newS) {
    const r1 = splitRecs(oldS), r2 = splitRecs(newS), { changes } = xDiff(r1, r2, 'myers', true);
    const rec = (pre, l) => pre + (l.endsWith('\n') ? l : l + '\n\\ No newline at end of file\n');
    let out = '', funcPrev = -1, func = '';
    for (let k = 0; k < changes.length;) {
      let e = k;
      while (e + 1 < changes.length && changes[e + 1].i1 - (changes[e].i1 + changes[e].chg1) <= 6) e++;
      const xch = changes[k], xche = changes[e];
      const s1 = Math.max(xch.i1 - 3, 0), s2 = Math.max(xch.i2 - 3, 0);
      const lctx = Math.min(3, r1.length - (xche.i1 + xche.chg1), r2.length - (xche.i2 + xche.chg2));
      const e1 = xche.i1 + xche.chg1 + lctx, e2 = xche.i2 + xche.chg2 + lctx;
      for (let l = s1 - 1; l !== funcPrev && l >= 0; l--) {
        if (/^[A-Za-z_$]/.test(r1[l])) { func = r1[l].slice(0, 80).replace(/\s+$/, ''); break; }
      }
      funcPrev = s1 - 1;
      const rng = (s, n) => (n === 1 ? `${s + 1}` : `${n === 0 ? s : s + 1},${n}`);
      out += `@@ -${rng(s1, e1 - s1)} +${rng(s2, e2 - s2)} @@${func ? ' ' + func : ''}\n`;
      let p2 = s2;
      for (; p2 < xch.i2; p2++) out += rec(' ', r2[p2]);
      let p1 = xch.i1; p2 = xch.i2;
      for (let c = k; ; c++) {
        const x = changes[c];
        for (; p1 < x.i1 && p2 < x.i2; p1++, p2++) out += rec(' ', r2[p2]);
        for (p1 = x.i1; p1 < x.i1 + x.chg1; p1++) out += rec('-', r1[p1]);
        for (p2 = x.i2; p2 < x.i2 + x.chg2; p2++) out += rec('+', r2[p2]);
        if (c === e) break;
        p1 = x.i1 + x.chg1; p2 = x.i2 + x.chg2;
      }
      for (p2 = xche.i2 + xche.chg2; p2 < e2; p2++) out += rec(' ', r2[p2]);
      k = e + 1;
    }
    return out;
  }
  // Three-way merge of one file, as `git merge` (ort, histogram diff, zealous conflicts) does it.
  // Returns { text, conflict }.
  function mergeText(baseS, oursS, theirsS, oursLabel, theirsLabel) {
    if (oursS === theirsS) return { text: oursS, conflict: false };
    if (baseS === oursS) return { text: theirsS, conflict: false };
    if (baseS === theirsS) return { text: oursS, conflict: false };
    const o = splitRecs(baseS), a = splitRecs(oursS), b = splitRecs(theirsS);
    const d1 = xDiff(o, a, 'histogram', false), d2 = xDiff(o, b, 'histogram', false);
    let s1 = d1.changes, s2 = d2.changes;
    if (!s1.length) return { text: theirsS, conflict: false };
    if (!s2.length) return { text: oursS, conflict: false };
    const ms = [];
    const append = (mode, i0, chg0, i1, chg1, i2, chg2) => {
      const m = ms[ms.length - 1];
      if (m && (i1 <= m.i1 + m.chg1 || i2 <= m.i2 + m.chg2)) {
        if (mode !== m.mode) m.mode = 0;
        m.chg0 = i0 + chg0 - m.i0; m.chg1 = i1 + chg1 - m.i1; m.chg2 = i2 + chg2 - m.i2;
      } else ms.push({ mode, i0, chg0, i1, chg1, i2, chg2 });
    };
    let p = 0, q = 0;
    while (p < s1.length && q < s2.length) {
      const x = s1[p], y = s2[q];
      if (x.i1 + x.chg1 < y.i1) { append(1, x.i1, x.chg1, x.i2, x.chg2, y.i2 - y.i1 + x.i1, x.chg1); p++; continue; }
      if (y.i1 + y.chg1 < x.i1) { append(2, y.i1, y.chg1, x.i2 - x.i1 + y.i1, y.chg1, y.i2, y.chg2); q++; continue; }
      const same = x.i1 === y.i1 && x.chg1 === y.chg1 && x.chg2 === y.chg2 && a.slice(x.i2, x.i2 + x.chg2).join('') === b.slice(y.i2, y.i2 + y.chg2).join('');
      if (!same) {
        const off = x.i1 - y.i1, ffo = off + x.chg1 - y.chg1;
        let i0 = x.i1, i1 = x.i2, i2 = y.i2;
        if (off > 0) { i0 -= off; i1 -= off; } else i2 += off;
        let chg0 = x.i1 + x.chg1 - i0, chg1 = x.i2 + x.chg2 - i1, chg2 = y.i2 + y.chg2 - i2;
        if (ffo < 0) { chg0 -= ffo; chg1 -= ffo; } else chg2 += ffo;
        append(0, i0, chg0, i1, chg1, i2, chg2);
      }
      const e1 = x.i1 + x.chg1, e2 = y.i1 + y.chg1;
      if (e1 >= e2) q++;
      if (e2 >= e1) p++;
    }
    for (; p < s1.length; p++) { const x = s1[p]; append(1, x.i1, x.chg1, x.i2, x.chg2, x.i1 + b.length - o.length, x.chg1); }
    for (; q < s2.length; q++) { const y = s2[q]; append(2, y.i1, y.chg1, y.i1 + a.length - o.length, y.chg1, y.i2, y.chg2); }
    // xdl_refine_conflicts: diff the two sides of each conflict and keep only the differing parts.
    for (let k = 0; k < ms.length; k++) {
      const m = ms[k];
      if (m.mode || !m.chg1 || !m.chg2) continue;
      const i1 = m.i1, i2 = m.i2;
      const r = xDiff(a.slice(m.i1, m.i1 + m.chg1), b.slice(m.i2, m.i2 + m.chg2), 'histogram', false).changes;
      if (!r.length) { m.mode = 4; continue; }
      const parts = r.map((c) => ({ mode: 0, i1: c.i1 + i1, chg1: c.chg1, i2: c.i2 + i2, chg2: c.chg2, i0: m.i0, chg0: m.chg0 }));
      ms.splice(k, 1, ...parts); k += parts.length - 1;
    }
    // xdl_simplify_non_conflicts: conflicts 3 or fewer lines apart become one.
    for (let k = 0; k + 1 < ms.length;) {
      const m = ms[k], n = ms[k + 1];
      if (m.mode !== 0 || n.mode !== 0 || n.i1 - (m.i1 + m.chg1) > 3) { k++; continue; }
      m.chg1 = n.i1 + n.chg1 - m.i1; m.chg2 = n.i2 + n.chg2 - m.i2; ms.splice(k + 1, 1);
    }
    const withNl = (l) => (l.endsWith('\n') ? l : l + '\n');
    let out = '', i = 0, conflict = false;
    for (const m of ms) {
      if (m.mode === 0) {
        conflict = true;
        out += a.slice(i, m.i1).join('') + `<<<<<<< ${oursLabel}\n`;
        const A = a.slice(m.i1, m.i1 + m.chg1), B = b.slice(m.i2, m.i2 + m.chg2);
        out += A.map((l, k) => (k === A.length - 1 ? withNl(l) : l)).join('') + '=======\n';
        out += B.map((l, k) => (k === B.length - 1 ? withNl(l) : l)).join('') + `>>>>>>> ${theirsLabel}\n`;
      } else if (m.mode & 3) {
        out += a.slice(i, m.i1).join('');
        if (m.mode & 1) { const A = a.slice(m.i1, m.i1 + m.chg1); out += A.map((l, k) => (k === A.length - 1 && (m.mode & 2) ? withNl(l) : l)).join(''); }
        if (m.mode & 2) out += b.slice(m.i2, m.i2 + m.chg2).join('');
      } else continue;
      i = m.i1 + m.chg1;
    }
    out += a.slice(i).join('');
    return { text: out, conflict };
  }

  /* ----- repositories, refs and revisions ----- */
  function newRepo() {
    return { objects: new Map(), index: new Map(), refs: {}, head: 'main', detached: null, reflog: [], tags: {}, remotes: {}, remoteRefs: {}, remoteHead: {}, upstream: {}, stash: [], merge: null, squash: null, unmerged: new Map(), config: {}, origHead: null, fetchHead: null };
  }
  function findRepo(sh, dir) {
    let d = dir || sh.cwd;
    for (;;) { if (sh.repos[d]) return { root: d, repo: sh.repos[d] }; if (d === '/') return null; d = parent(d); }
  }
  const relOf = (root, abs) => (abs === root ? '' : abs.slice(root === '/' ? 1 : root.length + 1));
  const headId = (repo) => (repo.detached != null ? repo.detached : repo.refs[repo.head] ?? null);
  const commitOf = (repo, id) => repo.objects.get(id);
  const treeOf = (repo, id) => (id == null ? new Map() : commitOf(repo, id).tree);
  const headTree = (repo) => treeOf(repo, headId(repo));
  function moveHead(repo, id, msg) {
    if (repo.detached != null) repo.detached = id; else repo.refs[repo.head] = id;
    repo.reflog.push({ id, msg });
  }
  const headName = (repo) => (repo.detached != null ? null : repo.head);
  function ancestors(repo, c) {
    const seen = new Set(), stack = c == null ? [] : [c];
    while (stack.length) { const x = stack.pop(); if (seen.has(x)) continue; seen.add(x); stack.push(...commitOf(repo, x).parents); }
    return seen;
  }
  const isAncestor = (repo, a, b) => a == null || (b != null && ancestors(repo, b).has(a));
  // Commits in the order `git log` prints them when every commit has the same date: a
  // breadth-first walk from the starting tips, parents in order.
  function walk(repo, tips, exclude) {
    const hidden = new Set(); exclude.forEach((x) => ancestors(repo, x).forEach((c) => hidden.add(c)));
    const out = [], seen = new Set(), queue = [];
    for (const t of tips) if (t != null && !seen.has(t)) { seen.add(t); queue.push(t); }
    while (queue.length) {
      const c = queue.shift();
      if (!hidden.has(c)) out.push(c);
      for (const p of commitOf(repo, c).parents) if (!seen.has(p)) { seen.add(p); queue.push(p); }
    }
    return out;
  }
  function mergeBase(repo, a, b) {
    const ca = ancestors(repo, a), cb = ancestors(repo, b);
    const common = [...ca].filter((x) => cb.has(x));
    // The best common ancestors are the ones no other common ancestor descends from.
    const best = common.filter((x) => !common.some((y) => y !== x && ancestors(repo, y).has(x)));
    return best.length ? best.sort()[0] : null;
  }
  // Resolves a revision such as HEAD~2, main^, origin/main, v1.0, HEAD@{1}, stash@{0} or an id prefix.
  function resolveRev(repo, spec) {
    if (spec == null) return null;
    const m = /^(.*?)((?:[~^]\d*)*)$/.exec(spec);
    let name = m[1], id = null;
    const rl = /^(.*)@\{(\d+)\}$/.exec(name);
    if (name === 'HEAD' || name === '@') id = headId(repo);
    else if (rl) {
      const n = +rl[2];
      if (rl[1] === '' || rl[1] === 'HEAD') { const e = repo.reflog[repo.reflog.length - 1 - n]; id = e ? e.id : null; }
      else if (rl[1] === 'stash' || rl[1] === 'refs/stash') id = repo.stash[n] ? repo.stash[n].w : null;
    } else if (name === 'ORIG_HEAD') id = repo.origHead;
    else if (name === 'MERGE_HEAD') id = repo.merge ? repo.merge.theirs : null;
    else if (name === 'FETCH_HEAD') id = repo.fetchHead;
    else if (name === 'stash' || name === 'refs/stash') id = repo.stash[0] ? repo.stash[0].w : null;
    else {
      const bare = name.replace(/^refs\/(heads|tags|remotes)\//, (x, k) => (k === 'remotes' ? 'remotes/' : ''));
      if (repo.tags[name] && !name.startsWith('refs/heads/')) id = repo.tags[name].commit;
      else if (repo.refs[bare] != null && !name.startsWith('refs/tags/')) id = repo.refs[bare];
      else if (repo.tags[bare]) id = repo.tags[bare].commit;
      else {
        const rr = bare.replace(/^remotes\//, '');
        if (repo.remoteRefs[rr] != null) id = repo.remoteRefs[rr];
        else if (repo.remotes[rr] != null && repo.remoteHead[rr] && repo.remoteRefs[rr + '/' + repo.remoteHead[rr]] != null) id = repo.remoteRefs[rr + '/' + repo.remoteHead[rr]];
        else if (/^[0-9a-f]{4,40}$/.test(name)) {
          const hits = [...repo.objects.keys()].filter((k) => k.startsWith(name));
          const tagHits = Object.values(repo.tags).filter((t) => t.id && t.id.startsWith(name));
          if (hits.length === 1 && !tagHits.length) id = hits[0];
          else if (!hits.length && tagHits.length === 1) id = tagHits[0].commit;
        }
      }
    }
    if (id == null) return null;
    for (const s of m[2].match(/[~^]\d*/g) || []) {
      const n = s.length > 1 ? +s.slice(1) : 1, c = commitOf(repo, id);
      if (s[0] === '~') { for (let k = 0; k < n && id != null; k++) id = commitOf(repo, id).parents[0] ?? null; }
      else id = n === 0 ? id : c.parents[n - 1] ?? null;
      if (id == null) return null;
    }
    return id;
  }
  const badRev = (spec) => ({ err: `fatal: ambiguous argument '${spec}': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'\n`, code: 128 });

  /* ----- ignore rules (.gitignore) ----- */
  function ignoreRules(sh, root, dirRel) {
    const f = sh.fs.get((dirRel ? root + '/' + dirRel : root) + '/.gitignore');
    if (!f || f.dir) return [];
    return f.data.split('\n').map((raw, i) => ({ raw, line: i + 1 })).filter((r) => r.raw.trim() && !r.raw.startsWith('#')).map((r) => {
      let p = r.raw.replace(/(^|[^\\])\s+$/, '$1'), neg = false, dirOnly = false;
      if (p.startsWith('!')) { neg = true; p = p.slice(1); }
      if (p.startsWith('\\')) p = p.slice(1);
      if (p.endsWith('/')) { dirOnly = true; p = p.slice(0, -1); }
      const anchored = p.includes('/');
      p = p.replace(/^\//, '');
      let re = '';
      for (let i = 0; i < p.length; i++) {
        const c = p[i];
        if (c === '*' && p[i + 1] === '*' && (i === 0 || p[i - 1] === '/') && (i + 2 === p.length || p[i + 2] === '/')) {
          if (i + 2 === p.length) re += '.*'; else { re += '(?:.*/)?'; i++; }
          i++;
        } else if (c === '*') re += anchored ? '[^/]*' : '.*';
        else if (c === '?') re += '[^/]';
        else if (c === '[') { const j = p.indexOf(']', i + 2); if (j > i) { re += '[' + p.slice(i + 1, j).replace(/^!/, '^').replace(/\\/g, '\\\\') + ']'; i = j; } else re += '\\['; }
        else if (c === '\\' && i + 1 < p.length) re += p[++i].replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
        else re += c.replace(/[.+^${}()|\\/]/g, '\\$&');
      }
      return { neg, dirOnly, anchored, re: new RegExp('^' + re + '$'), base: dirRel, source: (dirRel ? dirRel + '/' : '') + '.gitignore', line: r.line, pattern: r.raw.replace(/\s+$/, '') };
    });
  }
  // Returns the rule that decides whether rel (a file, or a folder when isDir) is ignored, or null.
  function ignoreMatch(sh, root, rel, isDir) {
    const parts = rel.split('/');
    for (let i = 1; i <= parts.length; i++) {
      const p = parts.slice(0, i).join('/'), dir = i < parts.length || isDir;
      let hit = null;
      for (let k = 0; k < i; k++) {
        const base = parts.slice(0, k).join('/');
        for (const r of ignoreRules(sh, root, base)) {
          const sub = base ? p.slice(base.length + 1) : p;
          if (r.dirOnly && !dir) continue;
          if (r.anchored ? r.re.test(sub) : r.re.test(sub.slice(sub.lastIndexOf('/') + 1))) hit = r;
        }
      }
      if (hit && !hit.neg && i < parts.length) return hit;
      if (i === parts.length) return hit;
    }
    return null;
  }
  const ignored = (sh, root, rel, isDir) => { const r = ignoreMatch(sh, root, rel, isDir); return !!(r && !r.neg); };
  function workTree(sh, root) {
    const files = new Map();
    const nested = Object.keys(sh.repos).filter((r) => r !== root && r.startsWith(root + '/'));
    for (const [k, v] of sh.fs) {
      if (v.dir || !k.startsWith(root + '/')) continue;
      if (nested.some((n) => k.startsWith(n + '/'))) continue;
      const rel = relOf(root, k);
      if (rel === '.git' || rel.startsWith('.git/')) continue;
      files.set(rel, v.data);
    }
    return files;
  }
  const trackedOrHead = (repo) => new Set([...repo.index.keys(), ...headTree(repo).keys(), ...repo.unmerged.keys()]);
  function untrackedFiles(sh, root, repo, wt) {
    return [...(wt || workTree(sh, root)).keys()].filter((p) => !repo.index.has(p) && !repo.unmerged.has(p) && !ignored(sh, root, p, false)).sort(cmpC);
  }

  /* ----- comparing trees ----- */
  // Changes between two path->contents maps, with exact renames detected, sorted like Git.
  function treeDiff(a, b, renames) {
    const out = [];
    for (const p of new Set([...a.keys(), ...b.keys()])) {
      const x = a.get(p), y = b.get(p);
      if (x === y) continue;
      out.push({ path: p, old: x, new: y, status: x == null ? 'A' : y == null ? 'D' : 'M' });
    }
    if (renames !== false) {
      for (const add of out.filter((c) => c.status === 'A')) {
        const del = out.find((c) => c.status === 'D' && !c.used && c.old === add.new);
        if (del) { del.used = true; add.status = 'R'; add.from = del.path; add.old = del.old; }
      }
    }
    return out.filter((c) => !c.used).sort((p, q) => cmpC(p.path, q.path));
  }
  function prettyRename(a, b) {
    let pre = 0; for (let i = 0; i < Math.min(a.length, b.length) && a[i] === b[i]; i++) if (a[i] === '/') pre = i + 1;
    let suf = 0;
    for (let i = 1; i <= Math.min(a.length, b.length) - pre && a[a.length - i] === b[b.length - i]; i++) if (a[a.length - i] === '/') suf = i;
    if (!pre && !suf) return `${a} => ${b}`;
    return `${a.slice(0, pre)}{${a.slice(pre, a.length - suf)} => ${b.slice(pre, b.length - suf)}}${a.slice(a.length - suf)}`;
  }
  function statLine(files, ins, del) {
    let s = ` ${files} file${files === 1 ? '' : 's'} changed`;
    if (ins || !del) s += `, ${ins} insertion${ins === 1 ? '' : 's'}(+)`;
    if (del || !ins) s += `, ${del} deletion${del === 1 ? '' : 's'}(-)`;
    return s + '\n';
  }
  function countChanges(changes) {
    return changes.map((c) => ({ ...c, ...lineStats(c.old, c.new), name: c.status === 'R' ? prettyRename(c.from, c.path) : c.path }));
  }
  // `--stat` output: " name | 3 ++-" lines and the summary line.
  function diffstat(changes) {
    const rows = countChanges(changes);
    if (!rows.length) return '';
    const nameW = Math.max(...rows.map((r) => r.name.length)), maxChange = Math.max(...rows.map((r) => r.ins + r.del));
    const numW = String(maxChange).length;
    let graphW = 80 - 1 - nameW - 3 - numW - 1;
    if (graphW > 40 && nameW + numW > 40) graphW = Math.max(40, 80 - nameW - numW - 5);
    const scale = (n) => (maxChange <= graphW || n === 0 ? n : Math.floor((n * (graphW - 1) + maxChange - 1) / maxChange) + 1);
    let out = '';
    for (const r of rows) {
      let plus = scale(r.ins), minus = scale(r.del);
      if (maxChange > graphW) { const total = scale(r.ins + r.del); if (plus + minus > total) { if (plus > minus) plus--; else minus--; } }
      out += ` ${r.name.padEnd(nameW)} | ${String(r.ins + r.del).padStart(numW)}${r.ins + r.del ? ' ' : ''}${'+'.repeat(plus)}${'-'.repeat(minus)}\n`;
    }
    return out + statLine(rows.length, rows.reduce((t, r) => t + r.ins, 0), rows.reduce((t, r) => t + r.del, 0));
  }
  function shortstat(changes) {
    const rows = countChanges(changes);
    return rows.length ? statLine(rows.length, rows.reduce((t, r) => t + r.ins, 0), rows.reduce((t, r) => t + r.del, 0)) : '';
  }
  function modeLines(changes) {
    return changes.map((c) => (c.status === 'A' ? ` create mode 100644 ${c.path}\n` : c.status === 'D' ? ` delete mode 100644 ${c.path}\n` : c.status === 'R' ? ` rename ${prettyRename(c.from, c.path)} (100%)\n` : '')).join('');
  }
  // `git diff` patch text for a list of changes.
  function patch(changes) {
    let out = '';
    for (const c of changes) {
      const a = c.status === 'R' ? c.from : c.path;
      out += `diff --git a/${a} b/${c.path}\n`;
      if (c.status === 'R') { out += `similarity index 100%\nrename from ${c.from}\nrename to ${c.path}\n`; continue; }
      if (c.status === 'A') out += 'new file mode 100644\n';
      if (c.status === 'D') out += 'deleted file mode 100644\n';
      const oid = c.old == null ? '0000000' : short(blobId(c.old)), nid = c.new == null ? '0000000' : short(blobId(c.new));
      out += `index ${oid}..${nid}${c.status === 'M' ? ' 100644' : ''}\n`;
      const body = unifiedHunks(c.old || '', c.new || '');
      if (!body) continue;
      out += `--- ${c.old == null ? '/dev/null' : 'a/' + a}\n+++ ${c.new == null ? '/dev/null' : 'b/' + c.path}\n` + body;
    }
    return out;
  }

  // `git diff` on a conflicted file: Git's dense combined diff ("diff --cc") of the working file
  // against our and their versions (a port of combine-diff.c for two parents).
  function combinedDiff(u, result, path) {
    const parentsData = [u.ours || '', u.theirs || ''];
    const rrecs = splitRecs(result || ''), cnt = rrecs.length;
    const sline = Array.from({ length: cnt + 2 }, (_, k) => ({ bol: k < cnt ? rrecs[k].replace(/\n$/, '') : null, flag: 0, lost: [], plost: [], pl: [0, 0] }));
    const NP = 2;
    for (let n = 0; n < NP; n++) {
      const nmask = 1 << n;
      const { changes } = xDiff(splitRecs(parentsData[n]), rrecs, 'myers', true);
      const prec = splitRecs(parentsData[n]);
      for (const c of changes) {
        let nb = c.chg2 ? c.i2 + 1 : c.i2, bucket;
        if (c.chg2 === 0) { bucket = sline[nb]; if (!nb) nb = 1; } else bucket = sline[nb - 1];
        for (let k = 0; k < c.chg1; k++) bucket.plost.push({ line: prec[c.i1 + k].replace(/\n$/, ''), map: nmask });
        for (let k = 0; k < c.chg2; k++) sline[c.i2 + k].flag |= nmask;
      }
      let p = 1;
      for (let lno = 0; lno <= cnt; lno++) {
        const sl = sline[lno];
        sl.pl[n] = p;
        if (sl.plost.length) {
          // coalesce_lines: merge this parent's lost lines into the list by LCS.
          const base = sl.lost, nw = sl.plost;
          if (!base.length) sl.lost = nw;
          else {
            const L = base.length, N = nw.length, lcs = [], dir = [];
            for (let i = 0; i <= L; i++) { lcs.push(new Array(N + 1).fill(0)); dir.push(new Array(N + 1).fill(0)); dir[i][0] = 1; }
            for (let j = 1; j <= N; j++) dir[0][j] = 2;
            for (let i = 1; i <= L; i++) for (let j = 1; j <= N; j++) {
              if (base[i - 1].line === nw[j - 1].line) { lcs[i][j] = lcs[i - 1][j - 1] + 1; dir[i][j] = 0; }
              else if (lcs[i][j - 1] >= lcs[i - 1][j]) { lcs[i][j] = lcs[i][j - 1]; dir[i][j] = 2; }
              else { lcs[i][j] = lcs[i - 1][j]; dir[i][j] = 1; }
            }
            const out = base.slice();
            let i = L, j = N, bi = L - 1;
            while (i !== 0 || j !== 0) {
              if (dir[i][j] === 0) { out[bi].map |= nmask; bi--; i--; j--; }
              else if (dir[i][j] === 2) { out.splice(bi + 1, 0, nw[j - 1]); j--; }
              else { bi--; i--; }
            }
            sl.lost = out;
          }
          sl.plost = [];
        }
        for (const ll of sl.lost) if (ll.map & nmask) p++;
        if (lno < cnt && !(sl.flag & nmask)) p++;
      }
      sline[cnt + 1].pl[n] = p;
    }
    const all = 3, mark = 4, noPre = 8, context = 3;
    for (let i = 0; i <= cnt; i++) { if ((sline[i].flag & all) || sline[i].lost.length) sline[i].flag |= mark; else sline[i].flag &= ~mark; }
    const tail = (b, i) => ((b + 1 <= i && !(sline[i - 1].flag & all)) ? i - 1 : i);
    let i = 0;
    while (i <= cnt) {
      while (i <= cnt && !(sline[i].flag & mark)) i++;
      if (cnt < i) break;
      const hb = i; let j;
      for (j = i + 1; j <= cnt; j++) {
        if (!(sline[j].flag & mark)) {
          let la = tail(hb, j); la = la + context < cnt + 1 ? la + context : cnt + 1;
          let contin = false;
          while (la && j <= --la) if (sline[la].flag & mark) { contin = true; break; }
          if (!contin) break;
          j = la;
        }
      }
      const he = j; let same = 0, inter = false;
      for (let k = i; k < he && !inter; k++) {
        const d = sline[k].flag & all;
        if (d) { if (!same) same = d; else if (same !== d) { inter = true; break; } }
        for (const ll of sline[k].lost) { if (inter) break; if (!same) same = ll.map; else if (same !== ll.map) inter = true; }
      }
      if (!inter && same !== all) for (let k = hb; k < he; k++) sline[k].flag &= ~mark;
      i = he;
    }
    // give_context
    const next = (m, k, unint) => { while (k <= cnt) { if (unint ? !(sline[k].flag & m) : (sline[k].flag & m)) return k; k++; } return k; };
    i = next(mark, 0, false);
    if (cnt < i) return '';
    while (i <= cnt) {
      let j = context < i ? i - context : 0, k;
      while (j < i) { if (!(sline[j].flag & mark)) sline[j].flag |= noPre; sline[j++].flag |= mark; }
      for (;;) {
        j = next(mark, i, true);
        if (cnt < j) { i = cnt + 1; break; }
        k = next(mark, j, false);
        j = tail(i, j);
        if (k < j + context) { while (j < k) sline[j++].flag |= mark; i = k; continue; }
        i = k; k = j + context < cnt + 1 ? j + context : cnt + 1;
        while (j < k) sline[j++].flag |= mark;
        break;
      }
    }
    let out = `diff --cc ${path}\nindex ${short(blobId(parentsData[0]))},${short(blobId(parentsData[1]))}..0000000\n--- a/${path}\n+++ b/${path}\n`;
    let lno = 0;
    for (;;) {
      let comment = null;
      while (lno <= cnt && !(sline[lno].flag & mark)) { if (sline[lno].bol && /^[A-Za-z_$]/.test(sline[lno].bol)) comment = sline[lno].bol; lno++; }
      if (cnt < lno) break;
      let he = lno + 1; while (he <= cnt && (sline[he].flag & mark)) he++;
      let rlines = he - lno; if (cnt < he) rlines--;
      out += '@@@' + [0, 1].map((n) => ` -${sline[lno].pl[n]},${sline[he].pl[n] - sline[lno].pl[n]}`).join('') + ` +${lno + 1},${rlines} @@@`;
      if (comment) { let end = 0; for (let k = 0; k < 40 && k < comment.length; k++) if (!/\s/.test(comment[k])) end = k; if (end) out += ' ' + comment.slice(0, end); }
      out += '\n';
      while (lno < he) {
        const sl = sline[lno++];
        if (!(sl.flag & noPre)) for (const ll of sl.lost) out += [0, 1].map((n) => (ll.map & (1 << n) ? '-' : ' ')).join('') + ll.line + '\n';
        if (cnt < lno) break;
        out += [0, 1].map((n) => (sl.flag & (1 << n) ? '+' : ' ')).join('') + sl.bol + '\n';
      }
    }
    return out;
  }

  /* ----- status ----- */
  function statusLines(sh, root, repo, base) {
    const head = base || headTree(repo), idx = repo.index, wt = workTree(sh, root), out = [];
    const staged = treeDiff(head, idx, true).filter((c) => !repo.unmerged.has(c.path));
    const byPath = new Map();
    for (const c of staged) byPath.set(c.path, { x: c.status, from: c.from });
    for (const p of idx.keys()) {
      if (repo.unmerged.has(p)) continue;
      const y = !wt.has(p) ? 'D' : wt.get(p) !== idx.get(p) ? 'M' : null;
      if (y) { const e = byPath.get(p) || { x: ' ' }; e.y = y; byPath.set(p, e); }
    }
    for (const [p, u] of repo.unmerged) byPath.set(p, { u: u.base == null ? (u.ours != null && u.theirs != null ? 'AA' : u.ours != null ? 'AU' : 'UA') : u.ours == null ? 'DU' : u.theirs == null ? 'UD' : 'UU' });
    for (const p of [...byPath.keys()].sort(cmpC)) {
      const e = byPath.get(p);
      if (e.u) out.push(e.u + ' ' + p);
      else out.push((e.x || ' ') + (e.y || ' ') + ' ' + (e.from ? `${e.from} -> ${p}` : p));
    }
    // Untracked files inside a folder with nothing tracked show as the folder ("?? docs/").
    const known = [...trackedOrHead(repo)];
    const shown = new Set();
    for (const p of untrackedFiles(sh, root, repo, wt)) {
      const parts = p.split('/');
      let label = p;
      for (let i = 1; i < parts.length; i++) {
        const dir = parts.slice(0, i).join('/') + '/';
        if (!known.some((k) => k.startsWith(dir))) { label = dir; break; }
      }
      shown.add(label);
    }
    return out.concat([...shown].sort(cmpC).map((p) => '?? ' + p));
  }
  // "Your branch is ahead of 'origin/main' by 1 commit." and friends; '' when there is no upstream.
  function trackingInfo(repo, b) {
    const up = b && repo.upstream[b];
    if (!up) return null;
    const name = `${up.remote}/${up.merge}`, theirs = repo.remoteRefs[name];
    if (theirs == null) return { name, gone: true };
    const mine = repo.refs[b];
    const ahead = walk(repo, [mine], [theirs]).length, behind = walk(repo, [theirs], [mine]).length;
    return { name, ahead, behind };
  }
  function trackingText(repo, b) {
    const t = trackingInfo(repo, b);
    if (!t) return '';
    const n = (k) => `${k} commit${k === 1 ? '' : 's'}`;
    if (t.gone) return `Your branch is based on '${t.name}', but the upstream is gone.\n`;
    if (!t.ahead && !t.behind) return `Your branch is up to date with '${t.name}'.\n`;
    if (t.ahead && !t.behind) return `Your branch is ahead of '${t.name}' by ${n(t.ahead)}.\n`;
    if (!t.ahead) return `Your branch is behind '${t.name}' by ${n(t.behind)}, and can be fast-forwarded.\n`;
    return `Your branch and '${t.name}' have diverged,\nand have ${t.ahead} and ${t.behind} different commits each, respectively.\n`;
  }
  // amend: { tree, initial } when `git commit --amend` reports against HEAD's parent.
  function longStatus(sh, root, repo, forCommit, amend) {
    const lines = statusLines(sh, root, repo, amend ? amend.tree : undefined);
    const initial = amend ? amend.initial : headId(repo) == null;
    let out = repo.detached != null ? `HEAD detached at ${short(repo.detachedFrom || repo.detached)}\n` : `On branch ${repo.head}\n`;
    const track = repo.detached == null && !initial ? trackingText(repo, repo.head) : '';
    if (track) out += track + '\n';
    if (initial) out += forCommit ? '\nInitial commit\n\n' : '\nNo commits yet\n\n';
    if (repo.merge) out += repo.unmerged.size ? 'You have unmerged paths.\n\n' : 'All conflicts fixed but you are still merging.\n\n';
    const tracked = lines.filter((l) => !l.startsWith('??'));
    const unmerged = tracked.filter((l) => /^(UU|AA|DU|UD|AU|UA)/.test(l));
    const normal = tracked.filter((l) => !unmerged.includes(l));
    const staged = normal.filter((l) => l[0] !== ' '), changed = normal.filter((l) => l[1] !== ' '), untracked = lines.filter((l) => l.startsWith('??'));
    const name = { A: 'new file:   ', M: 'modified:   ', D: 'deleted:    ', R: 'renamed:    ' };
    const uname = { UU: 'both modified:   ', AA: 'both added:      ', DU: 'deleted by us:   ', UD: 'deleted by them: ', AU: 'added by us:     ', UA: 'added by them:   ' };
    if (staged.length) out += 'Changes to be committed:\n' + staged.map((l) => `\t${name[l[0]]}${l.slice(3)}\n`).join('') + '\n';
    if (unmerged.length) out += 'Unmerged paths:\n' + unmerged.map((l) => `\t${uname[l.slice(0, 2)]}${l.slice(3)}\n`).join('') + '\n';
    if (changed.length) out += 'Changes not staged for commit:\n' + changed.map((l) => `\t${name[l[1]]}${l.slice(3).replace(/^.* -> /, '')}\n`).join('') + '\n';
    if (untracked.length) out += 'Untracked files:\n' + untracked.map((l) => `\t${l.slice(3)}\n`).join('') + '\n';
    if (!staged.length) {
      if (amend) out += 'No changes\n';
      else if (changed.length || unmerged.length) out += 'no changes added to commit\n';
      else if (untracked.length) out += 'nothing added to commit but untracked files present\n';
      else if (initial) out += 'nothing to commit\n';
      else out += 'nothing to commit, working tree clean\n';
    }
    return out;
  }

  /* ----- working tree updates ----- */
  function writeFile(sh, abs, data) {
    let d = parent(abs); const need = [];
    while (!sh.fs.has(d)) { need.unshift(d); d = parent(d); }
    need.forEach((x) => sh.fs.set(x, { dir: true, mode: 0o755 }));
    const old = sh.fs.get(abs);
    sh.fs.set(abs, { data, mode: old && !old.dir ? old.mode : 0o644 });
  }
  function removeFile(sh, root, abs) {
    sh.fs.delete(abs);
    // Git removes folders that become empty.
    let d = parent(abs);
    while (d !== root && d.startsWith(root + '/') && sh.fs.has(d) && ![...sh.fs.keys()].some((k) => k.startsWith(d + '/'))) { sh.fs.delete(d); d = parent(d); }
  }
  // Moves index and working tree from one tree to another (files not involved are left alone).
  function checkoutTree(sh, root, repo, from, to) {
    for (const p of from.keys()) if (!to.has(p)) removeFile(sh, root, root + '/' + p);
    for (const [p, data] of to) if (from.get(p) !== data || !sh.fs.has(root + '/' + p)) writeFile(sh, root + '/' + p, data);
    repo.index = new Map(to);
  }
  // Paths whose index or working-tree contents differ from HEAD.
  function dirtyPaths(sh, root, repo) {
    const head = headTree(repo), wt = workTree(sh, root), out = new Set();
    for (const p of new Set([...head.keys(), ...repo.index.keys()])) {
      if (repo.index.get(p) !== head.get(p)) out.add(p);
      else if (repo.index.has(p) && wt.get(p) !== repo.index.get(p)) out.add(p);
    }
    return out;
  }
  // Paths a merge, revert or stash may not touch: staged changes, or working files that differ
  // from the index (a file that is simply missing does not block).
  function blockingPaths(sh, root, repo) {
    const head = headTree(repo), wt = workTree(sh, root), out = new Set();
    for (const p of new Set([...head.keys(), ...repo.index.keys()])) {
      if (repo.index.get(p) !== head.get(p)) out.add(p);
      else if (repo.index.has(p) && wt.has(p) && wt.get(p) !== repo.index.get(p)) out.add(p);
    }
    return out;
  }
  function stagedPaths(repo) { return treeDiff(headTree(repo), repo.index, false).map((c) => c.path); }

  // Three-way merge of trees. Returns { tree, conflicts: [{path, base, ours, theirs, text?}], messages, auto }.
  function mergeTrees(base, ours, theirs, oursLabel, theirsLabel) {
    const tree = new Map(), conflicts = [], messages = [];
    for (const p of [...new Set([...base.keys(), ...ours.keys(), ...theirs.keys()])].sort(cmpC)) {
      const b = base.get(p), o = ours.get(p), t = theirs.get(p);
      let r;
      if (o === t) r = o;
      else if (b === o) r = t;
      else if (b === t) r = o;
      else if (o != null && t != null) {
        messages.push(`Auto-merging ${p}\n`);
        const m = mergeText(b == null ? '' : b, o, t, oursLabel, theirsLabel);
        if (m.conflict) { messages.push(`CONFLICT (${b == null ? 'add/add' : 'content'}): Merge conflict in ${p}\n`); conflicts.push({ path: p, base: b, ours: o, theirs: t, text: m.text }); continue; }
        r = m.text;
      } else {
        const delIn = o == null ? oursLabel : theirsLabel, modIn = o == null ? theirsLabel : oursLabel;
        messages.push(`CONFLICT (modify/delete): ${p} deleted in ${delIn} and modified in ${modIn}.  Version ${modIn} of ${p} left in tree.\n`);
        conflicts.push({ path: p, base: b, ours: o, theirs: t, text: o != null ? o : t });
        continue;
      }
      if (r != null) tree.set(p, r);
    }
    return { tree, conflicts, messages };
  }

  /* ----- output helpers ----- */
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  function decorations(repo, id) {
    const names = [];
    for (const n of Object.keys(repo.refs)) if (repo.refs[n] === id) names.push({ full: 'refs/heads/' + n, show: n, head: repo.detached == null && n === repo.head });
    for (const n of Object.keys(repo.remoteRefs)) if (repo.remoteRefs[n] === id) names.push({ full: 'refs/remotes/' + n, show: n });
    for (const n of Object.keys(repo.remoteHead)) if (repo.remoteRefs[n + '/' + repo.remoteHead[n]] === id) names.push({ full: 'refs/remotes/' + n + '/HEAD', show: n + '/HEAD' });
    for (const n of Object.keys(repo.tags)) if (repo.tags[n].commit === id) names.push({ full: 'refs/tags/' + n, show: 'tag: ' + n });
    if (repo.stash[0] && repo.stash[0].w === id) names.push({ full: 'refs/stash', show: 'refs/stash' });
    names.sort((a, b) => cmpC(b.full, a.full));
    const head = names.find((x) => x.head);
    const rest = names.filter((x) => x !== head).map((x) => x.show);
    if (head) return ['HEAD -> ' + head.show, ...rest];
    if (repo.detached === id) return ['HEAD', ...rest];
    return rest;
  }
  const indentMsg = (msg) => msg.replace(/\n$/, '').split('\n').map((l) => {
    let col = 0, s = '';
    for (const ch of l) { if (ch === '\t') { const n = 8 - (col % 8); s += ' '.repeat(n); col += n; } else { s += ch; col++; } }
    return '    ' + s;
  }).join('\n') + '\n';
  function formatCommit(repo, id, fmt) {
    const c = commitOf(repo, id), dec = decorations(repo, id);
    return fmt.replace(/%(H|h|s|an|ae|ad|cn|ce|cd|b|B|n|d|D|P|p|T|t|%)/g, (x, k) => ({
      H: id, h: short(id), s: subjectOf(c.msg), an: c.author.name, ae: c.author.email, ad: GIT_DATE, cn: c.committer ? c.committer.name : c.author.name, ce: c.committer ? c.committer.email : c.author.email, cd: GIT_DATE,
      b: bodyOf(c.msg), B: c.msg, n: '\n', d: dec.length ? ` (${dec.join(', ')})` : '', D: dec.join(', '), P: c.parents.join(' '), p: c.parents.map(short).join(' '), T: treeId(c.tree), t: short(treeId(c.tree)), '%': '%'
    })[k]);
  }
  function mediumHeader(repo, id, decorate) {
    const c = commitOf(repo, id), dec = decorate ? decorations(repo, id) : [];
    return `commit ${id}${dec.length ? ` (${dec.join(', ')})` : ''}\n${c.parents.length > 1 ? `Merge: ${c.parents.map(short).join(' ')}\n` : ''}Author: ${c.author.name} <${c.author.email}>\nDate:   ${GIT_DATE}\n\n${indentMsg(c.msg)}`;
  }
  const parentTree = (repo, id) => treeOf(repo, commitOf(repo, id).parents[0] ?? null);
  function commitSummary(repo, id, opts) {
    const c = commitOf(repo, id), b = headName(repo);
    let out = `[${b == null ? 'detached HEAD' : b}${opts && opts.root ? ' (root-commit)' : ''} ${short(id)}] ${subjectOf(c.msg)}\n`;
    if (opts && opts.merge) return out;
    if (opts && opts.date) out += ` Date: ${GIT_DATE}\n`;
    const changes = treeDiff(parentTree(repo, id), c.tree, true);
    return out + (shortstat(changes) || statLine(0, 0, 0)) + modeLines(changes);
  }
  function needWork(repo) { return headId(repo) == null ? { err: `fatal: your current branch '${repo.head}' does not have any commits yet\n`, code: 128 } : null; }

  /* ----- git ----- */
  function gitCmd(sh, args) {
    // Global options: -C <dir>, -c name=value, --no-pager, --version.
    let i = 0;
    const saved = sh.cwd;
    while (i < args.length && args[i].startsWith('-')) {
      if (args[i] === '-C') { const d = norm(sh, args[i + 1] || '.'); if (!sh.fs.has(d) || !sh.fs.get(d).dir) return { err: `fatal: cannot change to '${args[i + 1]}': No such file or directory\n`, code: 128 }; sh.cwd = d; i += 2; }
      else if (args[i] === '-c') i += 2;
      else if (args[i] === '--no-pager' || args[i] === '-P') i++;
      else if (args[i] === '--version') { sh.cwd = saved; return { out: 'git version 2.43.0\n' }; }
      else break;
    }
    try { return gitSub(sh, args[i], args.slice(i + 1)); } finally { sh.cwd = saved; }
  }
  function gitSub(sh, sub, rest) {
    if (!sub) return { err: 'usage: git [-v | --version] [-h | --help] [-C <path>] [-c <name>=<value>]\n           <command> [<args>]\n', code: 1 };
    // Short flags written together (-qam) count one by one; -q anywhere means quiet.
    const raw = rest.slice();
    rest = rest.map((a) => (/^-[a-zA-Z]{2,}$/.test(a) && a.includes('q') && !['-sb'].includes(a) ? a.replace(/q/g, '') + (a.replace(/q/g, '') === '-' ? 'q' : '') : a)).map((a) => (a === '-' && false ? a : a));
    const quiet = raw.some((a) => a === '-q' || a === '--quiet' || (/^-[a-zA-Z]{2,}$/.test(a) && a.includes('q')));
    const opts = rest.filter((a) => a !== '-q' && a !== '--quiet');
    const has = (...names) => names.some((n) => opts.includes(n));
    const valueOf = (short1, long) => {
      for (let k = 0; k < opts.length; k++) {
        if (opts[k] === short1 || opts[k] === long) return opts[k + 1];
        if (long && opts[k].startsWith(long + '=')) return opts[k].slice(long.length + 1);
      }
      return undefined;
    };
    if (sub === 'init') {
      if (has('--bare')) return { err: 'git: bare repositories are not simulated in the practice terminal\n', code: 1 };
      const b = valueOf('-b', '--initial-branch');
      const dir = norm(sh, opts.filter((a, k) => !a.startsWith('-') && opts[k - 1] !== '-b' && opts[k - 1] !== '--initial-branch')[0] || '.');
      if (!sh.fs.has(dir)) { const r = CMDS.mkdir(sh, ['-p', dir]); if (r.code) return r; }
      const existed = !!sh.repos[dir];
      if (!existed) { const r = newRepo(); if (b) r.head = b; sh.repos[dir] = r; sh.fs.set(dir + '/.git', { dir: true, mode: 0o755 }); }
      return { out: quiet ? '' : `${existed ? 'Reinitialized existing' : 'Initialized empty'} Git repository in ${dir}/.git/\n` };
    }
    if (sub === 'clone') return gitClone(sh, opts, quiet);
    if (sub === 'config' && (has('--global') || !findRepo(sh))) {
      if (!has('--global')) return { err: 'fatal: not in a git directory\n', code: 128 };
      return gitConfig(sh, sh.gitConfig || (sh.gitConfig = {}), opts.filter((a) => a !== '--global'), true);
    }
    if (sub === 'help' || sub === '--help') return { out: 'The practice terminal supports: init clone status add rm mv commit log show diff branch switch checkout merge restore reset revert cherry-pick rebase reflog stash tag describe remote fetch pull push clean config rev-parse ls-files check-ignore\n' };
    const found = findRepo(sh);
    if (!found) return { err: 'fatal: not a git repository (or any of the parent directories): .git\n', code: 128 };
    const { root, repo } = found;
    const relArg = (a) => relOf(root, norm(sh, a));
    const outside = (a) => { const abs = norm(sh, a); return abs !== root && !abs.startsWith(root + '/'); };
    const ctx = { sh, root, repo, opts, quiet, has, valueOf, relArg, outside, raw };
    const fn = GIT[sub];
    if (!fn) return { err: `git: '${sub}' is not supported in the practice terminal\n`, code: 1 };
    return fn(ctx);
  }

  function gitConfig(sh, store, opts, global) {
    const args = opts.filter((a) => !['--local', '--get', '--add', '--replace-all'].includes(a));
    if (args.includes('--list') || args.includes('-l')) {
      const g = { 'user.name': 'Learner', 'user.email': 'learner@example.com', 'init.defaultbranch': 'main', 'advice.detachedhead': 'false', ...(sh.gitConfig || {}) };
      return { out: Object.entries(global ? g : store).map(([k, v]) => `${k}=${v}\n`).join('') };
    }
    if (args[0] === '--unset') { const k = canonKey(args[1] || ''); if (!(k in store)) return { code: 5 }; delete store[k]; return {}; }
    const key = args[0];
    if (!key) return { err: 'error: no action specified\n', code: 129 };
    if (!/^[A-Za-z][\w-]*(\..+)?\.[A-Za-z][\w-]*$/.test(key)) return { err: `error: key does not contain a section: ${key}\n`, code: 2 };
    const k = canonKey(key);
    if (args.length < 2) {
      const v = k in store ? store[k] : global ? ({ 'user.name': 'Learner', 'user.email': 'learner@example.com', 'init.defaultbranch': 'main' })[k] : (sh.gitConfig || {})[k] ?? ({ 'user.name': 'Learner', 'user.email': 'learner@example.com', 'init.defaultbranch': 'main' })[k];
      return v == null ? { code: 1 } : { out: v + '\n' };
    }
    store[k] = args[1];
    return {};
  }
  function canonKey(key) {
    const parts = key.split('.');
    return parts.length > 2 ? `${parts[0].toLowerCase()}.${parts.slice(1, -1).join('.')}.${parts[parts.length - 1].toLowerCase()}` : key.toLowerCase();
  }

  function gitClone(sh, opts, quiet) {
    const pos = opts.filter((a, k) => !a.startsWith('-') && opts[k - 1] !== '-b' && opts[k - 1] !== '--branch');
    if (!pos[0]) return { err: 'fatal: You must specify a repository to clone.\n', code: 129 };
    const srcAbs = norm(sh, pos[0]);
    const src = sh.repos[srcAbs];
    if (!src) return { err: `fatal: repository '${pos[0]}' does not exist\n`, code: 128 };
    const name = pos[1] || base(srcAbs).replace(/\.git$/, '');
    const dst = norm(sh, name);
    if (sh.fs.has(dst) && (!sh.fs.get(dst).dir || children(sh, dst).length)) return { err: `fatal: destination path '${name}' already exists and is not an empty directory.\n`, code: 128 };
    CMDS.mkdir(sh, ['-p', dst]);
    sh.fs.set(dst + '/.git', { dir: true, mode: 0o755 });
    const repo = newRepo();
    sh.repos[dst] = repo;
    src.objects.forEach((v, k) => repo.objects.set(k, v));
    repo.remotes.origin = srcAbs;
    for (const [b, id] of Object.entries(src.refs)) if (id != null) repo.remoteRefs['origin/' + b] = id;
    for (const [t, v] of Object.entries(src.tags)) repo.tags[t] = v;
    let err = quiet ? '' : `Cloning into '${name}'...\n`;
    const want = opts.includes('-b') ? opts[opts.indexOf('-b') + 1] : src.head;
    if (src.refs[src.head] != null) repo.remoteHead.origin = src.head;
    const id = src.refs[want];
    repo.head = want;
    if (id == null) err += 'warning: You appear to have cloned an empty repository.\n';
    else {
      repo.refs[want] = id;
      repo.upstream[want] = { remote: 'origin', merge: want };
      checkoutTree(sh, dst, repo, new Map(), treeOf(repo, id));
      repo.reflog.push({ id, msg: `clone: from ${srcAbs}` });
    }
    if (!quiet) err += 'done.\n';
    return { err };
  }

  const GIT = {};
  GIT.config = ({ sh, repo, opts }) => gitConfig(sh, repo.config, opts.filter((a) => a !== '--local'), false);

  GIT.status = ({ sh, root, repo, has }) => {
    const lines = statusLines(sh, root, repo);
    if (has('-s', '--short', '--porcelain')) {
      let head = '';
      if (has('-b', '--branch', '-sb')) {
        if (repo.detached != null) head = '## HEAD (no branch)\n';
        else if (headId(repo) == null) head = `## No commits yet on ${repo.head}\n`;
        else {
          const t = trackingInfo(repo, repo.head);
          head = `## ${repo.head}` + (t ? `...${t.name}` + (t.gone ? ' [gone]' : t.ahead || t.behind ? ` [${[t.ahead ? `ahead ${t.ahead}` : '', t.behind ? `behind ${t.behind}` : ''].filter(Boolean).join(', ')}]` : '') : '') + '\n';
        }
      }
      return { out: head + joinLines(lines) };
    }
    if (has('-sb')) return GIT.status({ sh, root, repo, has: (...n) => ['-s', '-b'].some((x) => n.includes(x)) });
    return { out: longStatus(sh, root, repo) };
  };

  GIT.add = ({ sh, root, repo, opts, relArg, outside }) => {
    const wt = workTree(sh, root);
    const force = opts.includes('-f') || opts.includes('--force');
    if (opts.includes('-p') || opts.includes('--patch') || opts.includes('-i')) return { err: 'git: interactive staging (add -p) is not available in the practice terminal; stage whole files instead\n', code: 1 };
    const targets = opts.filter((a) => !a.startsWith('-'));
    const all = opts.includes('-A') || opts.includes('--all'), upd = opts.includes('-u') || opts.includes('--update');
    if (!targets.length && !all && !upd) return { err: 'Nothing specified, nothing added.\nhint: Maybe you wanted to say \'git add .\'?\nhint: Turn this message off by running\nhint: "git config advice.addEmptyPathspec false"\n', code: 0 };
    for (const t of targets) if (outside(t)) return { err: `fatal: ${t}: '${t}' is outside repository at '${root}'\n`, code: 128 };
    const pats = targets.length ? targets.map(relArg) : [''];
    const ignoredHits = [];
    for (const [k, pr] of pats.entries()) {
      const glob = /[*?[]/.test(pr) ? new RegExp('^' + pr.split('*').map((s) => s.replace(/[.+^${}()|\\]/g, '\\$&').replace(/\?/g, '.')).join('.*') + '$') : null;
      const inScope = (p) => (glob ? glob.test(p) : pr === '' || p === pr || p.startsWith(pr + '/'));
      const hits = [...wt.keys()].filter((p) => inScope(p) && (!upd || repo.index.has(p) || repo.unmerged.has(p)));
      const allowed = hits.filter((p) => force || repo.index.has(p) || repo.unmerged.has(p) || !ignored(sh, root, p, false));
      const gone = [...repo.index.keys(), ...repo.unmerged.keys()].filter((p) => inScope(p) && !wt.has(p));
      if (!hits.length && !gone.length) { if (!targets.length || pr === '') continue; return { err: `fatal: pathspec '${targets[k]}' did not match any files\n`, code: 128 }; }
      if (!allowed.length && !gone.length && hits.length) { ignoredHits.push(targets[k]); continue; }
      allowed.forEach((p) => { repo.index.set(p, wt.get(p)); repo.unmerged.delete(p); });
      gone.forEach((p) => { repo.index.delete(p); repo.unmerged.delete(p); });
    }
    if (ignoredHits.length) return { err: `The following paths are ignored by one of your .gitignore files:\n${ignoredHits.join('\n')}\nhint: Use -f if you really want to add them.\nhint: Turn this message off by running\nhint: "git config advice.addIgnoredFile false"\n`, code: 1 };
    return {};
  };

  GIT.rm = ({ sh, root, repo, opts, quiet, relArg }) => {
    const cached = opts.includes('--cached'), rec = opts.includes('-r'), force = opts.includes('-f') || opts.includes('--force');
    const targets = opts.filter((a) => !a.startsWith('-'));
    if (!targets.length) return { err: 'usage: git rm [-f | --force] [-n] [-r] [--cached] [--ignore-unmatch]\n', code: 129 };
    const head = headTree(repo), wt = workTree(sh, root), picked = [];
    for (const t of targets) {
      const pr = relArg(t);
      const exact = [...repo.index.keys(), ...repo.unmerged.keys()].filter((p) => p === pr);
      const inside = [...repo.index.keys(), ...repo.unmerged.keys()].filter((p) => pr === '' || p.startsWith(pr + '/'));
      if (!exact.length && !inside.length) return { err: `fatal: pathspec '${t}' did not match any files\n`, code: 128 };
      if (!exact.length && !rec) return { err: `fatal: not removing '${t}' recursively without -r\n`, code: 128 };
      picked.push(...exact, ...inside);
    }
    const list = [...new Set(picked)].sort(cmpC);
    if (!force) {
      const stagedChg = list.filter((p) => repo.index.has(p) && repo.index.get(p) !== head.get(p) && head.has(p) && wt.has(p) && wt.get(p) !== repo.index.get(p));
      const local = list.filter((p) => repo.index.has(p) && wt.has(p) && wt.get(p) !== repo.index.get(p) && !stagedChg.includes(p));
      const stagedOnly = list.filter((p) => repo.index.has(p) && repo.index.get(p) !== head.get(p) && !local.includes(p) && !stagedChg.includes(p));
      if (stagedChg.length) return { err: `error: the following file${stagedChg.length > 1 ? 's have' : ' has'} staged content different from both the\nfile and the HEAD:\n${stagedChg.map((p) => '    ' + p + '\n').join('')}(use -f to force removal)\n`, code: 1 };
      if (!cached && local.length) return { err: `error: the following file${local.length > 1 ? 's have' : ' has'} local modifications:\n${local.map((p) => '    ' + p + '\n').join('')}(use --cached to keep the file, or -f to force removal)\n`, code: 1 };
      if (!cached && stagedOnly.length) return { err: `error: the following file${stagedOnly.length > 1 ? 's have' : ' has'} changes staged in the index:\n${stagedOnly.map((p) => '    ' + p + '\n').join('')}(use --cached to keep the file, or -f to force removal)\n`, code: 1 };
    }
    let out = '';
    for (const p of list) {
      repo.index.delete(p); repo.unmerged.delete(p);
      if (!cached && sh.fs.has(root + '/' + p)) removeFile(sh, root, root + '/' + p);
      out += `rm '${p}'\n`;
    }
    return { out: quiet ? '' : out };
  };

  GIT.mv = ({ sh, root, repo, opts, relArg }) => {
    const pos = opts.filter((a) => !a.startsWith('-'));
    if (pos.length < 2) return { err: 'usage: git mv [<options>] <source>... <destination>\n', code: 129 };
    const dstArg = pos[pos.length - 1], dstAbs = norm(sh, dstArg);
    const srcs = pos.slice(0, -1);
    const intoDir = sh.fs.has(dstAbs) && sh.fs.get(dstAbs).dir;
    if (srcs.length > 1 && !intoDir) return { err: `fatal: destination '${dstArg}' is not a directory\n`, code: 128 };
    for (const s of srcs) {
      const sAbs = norm(sh, s), sRel = relOf(root, sAbs);
      const target = intoDir ? dstAbs + '/' + base(sAbs) : dstAbs, tRel = relOf(root, target);
      const tracked = [...repo.index.keys()].filter((p) => p === sRel || p.startsWith(sRel + '/'));
      if (!sh.fs.has(sAbs)) return { err: `fatal: bad source, source=${s}, destination=${relOf(root, target) || dstArg}\n`, code: 128 };
      if (!tracked.length) return { err: `fatal: not under version control, source=${sRel}, destination=${tRel}\n`, code: 128 };
      if (sh.fs.has(target) && !opts.includes('-f')) return { err: `fatal: destination exists, source=${sRel}, destination=${tRel}\n`, code: 128 };
      const r = CMDS.mv(sh, [sAbs, target]);
      if (r.code) return r;
      for (const p of tracked) { const np = tRel + p.slice(sRel.length); repo.index.set(np, repo.index.get(p)); repo.index.delete(p); }
    }
    return {};
  };

  GIT.commit = ({ sh, root, repo, opts, quiet }) => {
    const msgs = []; let all = false, amend = false, noEdit = false, allowEmpty = false, fixup = null, file = null;
    for (let k = 0; k < opts.length; k++) {
      const o = opts[k];
      if (o === '-m' || o === '--message') msgs.push(opts[++k] ?? '');
      else if (o.startsWith('--message=')) msgs.push(o.slice(10));
      else if (/^-[a-zA-Z]+$/.test(o) && o.endsWith('m') && !o.startsWith('--')) { if (o.includes('a')) all = true; msgs.push(opts[++k] ?? ''); }
      else if (o === '-a' || o === '--all') all = true;
      else if (o === '--amend') amend = true;
      else if (o === '--no-edit') noEdit = true;
      else if (o === '--allow-empty') allowEmpty = true;
      else if (o === '--fixup') fixup = opts[++k];
      else if (o.startsWith('--fixup=')) fixup = o.slice(8);
      else if (o === '-F' || o === '--file') file = opts[++k];
    }
    if (repo.unmerged.size) return { out: [...repo.unmerged.keys()].sort(cmpC).map((p) => `U\t${p}\n`).join(''), err: "error: Committing is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.\n", code: 128 };
    if (all) { const wt = workTree(sh, root); for (const p of [...repo.index.keys()]) { if (wt.has(p)) repo.index.set(p, wt.get(p)); else repo.index.delete(p); } }
    const head = headId(repo);
    if (amend && head == null) return { err: 'fatal: You have nothing to amend.\n', code: 128 };
    if (amend && repo.merge) return { err: 'fatal: You are in the middle of a merge -- cannot amend.\n', code: 128 };
    let msg;
    if (file != null) { const f = sh.fs.get(norm(sh, file)); if (!f || f.dir) return { err: `fatal: could not read log file '${file}': No such file or directory\n`, code: 128 }; msg = f.data; }
    else if (msgs.length) msg = msgs.join('\n\n');
    else if (fixup) { const id = resolveRev(repo, fixup); if (id == null) return { err: `fatal: could not lookup commit '${fixup}'\n`, code: 128 }; msg = 'fixup! ' + subjectOf(commitOf(repo, id).msg); }
    else if (amend && noEdit) msg = commitOf(repo, head).msg;
    else if (repo.merge) msg = repo.merge.msg;
    else return { err: 'error: the practice terminal cannot open an editor; write the message with git commit -m "message"\n', code: 1 };
    msg = repo.merge && !msgs.length && file == null ? msg : cleanMessage(msg);
    if (!msg) return { err: 'Aborting commit due to empty commit message.\n', code: 1 };
    const prevTree = amend ? parentTree(repo, head) : headTree(repo);
    const same = treeId(repo.index) === treeId(headTree(repo));
    if (same && !amend && !allowEmpty && !repo.merge) return { out: longStatus(sh, root, repo, true), code: 1 };
    if (amend && !allowEmpty && treeId(repo.index) === treeId(parentTree(repo, head)) && commitOf(repo, head).parents.length < 2) {
      const par = commitOf(repo, head).parents[0];
      return { out: longStatus(sh, root, repo, true, { tree: treeOf(repo, par ?? null), initial: par == null }), err: 'You asked to amend the most recent commit, but doing so would make\nit empty. You can repeat your command with --allow-empty, or you can\nremove the commit entirely with "git reset HEAD^".\n', code: 1 };
    }
    void prevTree;
    let parents, author, kind;
    if (amend) { const c = commitOf(repo, head); parents = c.parents; author = c.author; kind = 'commit (amend)'; }
    else if (repo.merge) { parents = [head, repo.merge.theirs]; kind = 'commit (merge)'; }
    else { parents = head == null ? [] : [head]; kind = head == null ? 'commit (initial)' : 'commit'; }
    const id = makeCommit(sh, repo, repo.index, parents, msg, author);
    moveHead(repo, id, `${kind}: ${subjectOf(msg)}`);
    const wasMerge = !!repo.merge;
    repo.merge = null; repo.squash = null;
    return { out: quiet ? '' : commitSummary(repo, id, { date: amend, merge: wasMerge, root: head == null }) };
  };

  // Splits log/diff/show arguments into revisions and paths.
  function revsAndPaths(ctx, list) {
    const revs = [], paths = []; let dash = false;
    for (const a of list) {
      if (a === '--') { dash = true; continue; }
      if (dash) { paths.push(ctx.relArg(a)); continue; }
      const parts = a.includes('...') ? a.split('...') : a.includes('..') ? a.split('..') : [a.replace(/^\^/, '')];
      if (parts.every((p) => p === '' || resolveRev(ctx.repo, p) != null)) revs.push(a);
      else if (ctx.sh.fs.has(norm(ctx.sh, a)) || [...ctx.repo.index.keys()].some((p) => p === ctx.relArg(a) || p.startsWith(ctx.relArg(a) + '/'))) paths.push(ctx.relArg(a));
      else return { error: badRev(a) };
    }
    return { revs, paths };
  }
  const touches = (tree1, tree2, paths) => paths.some((pr) => [...new Set([...tree1.keys(), ...tree2.keys()])].some((p) => (p === pr || p.startsWith(pr + '/') || pr === '') && tree1.get(p) !== tree2.get(p)));

  GIT.log = (ctx) => {
    const { repo, opts } = ctx;
    let fullOneline = false, max = Infinity, fmt = null, oneline = false, graph = false, all = false, reverse = false, firstParent = false, author = null, grep = null, decorate = false, stat = false, patchOut = false, sep = false;
    const rest = [];
    for (let k = 0; k < opts.length; k++) {
      const o = opts[k];
      if (o === '-n' || o === '--max-count') max = +opts[++k];
      else if (/^-n\d+$/.test(o)) max = +o.slice(2);
      else if (/^-\d+$/.test(o)) max = +o.slice(1);
      else if (o.startsWith('--max-count=')) max = +o.slice(12);
      else if (o === '--oneline') { oneline = true; fullOneline = false; fmt = null; sep = false; }
      else if (o === '--graph') graph = true;
      else if (o === '--all') all = true;
      else if (o === '--reverse') reverse = true;
      else if (o === '--first-parent') firstParent = true;
      else if (o === '--decorate') decorate = true;
      else if (o === '--no-decorate') decorate = false;
      else if (o === '--stat') stat = true;
      else if (o === '-p' || o === '--patch') patchOut = true;
      else if (o.startsWith('--author=')) author = o.slice(9);
      else if (o.startsWith('--grep=')) grep = o.slice(7);
      else if (o === '--author') author = opts[++k];
      else if (o === '--grep') grep = opts[++k];
      else if (o.startsWith('--format=') || o.startsWith('--pretty=')) {
        const v = o.replace(/^--(format|pretty)=/, '');
        oneline = false; sep = false;
        if (v === 'oneline') { oneline = true; fullOneline = true; }
        else if (v === 'medium') fmt = null;
        else if (v.startsWith('format:')) { fmt = v.slice(7); sep = true; }
        else fmt = v.replace(/^tformat:/, '');
      } else if (o === '--abbrev-commit' || o === '--no-merges' && false) { /* nothing */ }
      else if (o.startsWith('-') && o !== '--') return { err: `fatal: the practice terminal does not support 'git log ${o}'\n`, code: 128 };
      else rest.push(o);
    }
    const rp = revsAndPaths(ctx, rest);
    if (rp.error) return rp.error;
    const tips = [], hide = [];
    for (const r of rp.revs) {
      if (r.includes('...')) { const [a, b] = r.split('...').map((x) => resolveRev(repo, x || 'HEAD')); tips.push(a, b); const mb = mergeBase(repo, a, b); if (mb) hide.push(mb); }
      else if (r.includes('..')) { const [a, b] = r.split('..'); hide.push(resolveRev(repo, a || 'HEAD')); tips.push(resolveRev(repo, b || 'HEAD')); }
      else if (r.startsWith('^')) hide.push(resolveRev(repo, r.slice(1)));
      else tips.push(resolveRev(repo, r));
    }
    if (all) {
      for (const n of Object.keys(repo.refs).sort(cmpC)) if (repo.refs[n] != null) tips.push(repo.refs[n]);
      for (const n of Object.keys(repo.remoteRefs).sort(cmpC)) tips.push(repo.remoteRefs[n]);
      if (repo.stash[0]) tips.push(repo.stash[0].w);
      for (const n of Object.keys(repo.tags).sort(cmpC)) tips.push(repo.tags[n].commit);
      tips.push(headId(repo));
    }
    if (!tips.filter((x) => x != null).length) {
      if (headId(repo) == null) return needWork(repo);
      if (!rp.revs.length || rp.revs.every((r) => r.startsWith('^'))) tips.push(headId(repo));
    }
    let list;
    if (firstParent) { list = []; const seen = new Set(walk(repo, [], hide)); void seen; let c = tips[0]; const hidden = new Set(); hide.forEach((x) => ancestors(repo, x).forEach((y) => hidden.add(y))); while (c != null && !hidden.has(c)) { list.push(c); c = commitOf(repo, c).parents[0] ?? null; } }
    else list = walk(repo, tips, hide.filter((x) => x != null));
    if (rp.paths.length) {
      list = list.filter((id) => {
        const c = commitOf(repo, id);
        if (c.parents.length > 1) return c.parents.every((p) => touches(treeOf(repo, p), c.tree, rp.paths));
        return touches(parentTree(repo, id), c.tree, rp.paths);
      });
    }
    if (author) { const re = new RegExp(author); list = list.filter((id) => { const a = commitOf(repo, id).author; return re.test(`${a.name} <${a.email}>`); }); }
    if (grep) { const re = new RegExp(grep); list = list.filter((id) => re.test(commitOf(repo, id).msg)); }
    list = list.slice(0, max);
    if (reverse) list.reverse();
    if (graph) {
      const linear = list.every((id) => commitOf(repo, id).parents.length <= 1);
      if (!linear || (!oneline && fmt == null)) return { err: 'git: the practice terminal draws --graph only for straight histories with --oneline or --format; drop --graph to see the commits\n', code: 1 };
    }
    const show = (id) => {
      const c = commitOf(repo, id);
      let head;
      if (oneline) head = `${fullOneline ? id : short(id)}${decorate ? formatCommit(repo, id, '%d') : ''} ${subjectOf(c.msg)}\n`;
      else if (fmt != null) head = formatCommit(repo, id, fmt) + (sep ? '' : '\n');
      else head = mediumHeader(repo, id, decorate);
      if (graph) head = head.replace(/^/, '* ');
      let extra = '';
      if ((stat || patchOut) && c.parents.length <= 1) {
        const ch = treeDiff(parentTree(repo, id), c.tree, true);
        if (stat) extra += (oneline || fmt != null ? '' : '\n') + diffstat(ch);
        if (patchOut) extra += (oneline || fmt != null ? '' : '\n') + (stat ? '\n' : '') + patch(ch);
      }
      return head + extra;
    };
    let out;
    if (oneline || fmt != null) out = sep ? list.map(show).join('\n') : list.map(show).join('');
    else out = list.map(show).join('\n');
    return { out };
  };

  GIT.show = (ctx) => {
    const { repo, opts } = ctx;
    let fmt = null, oneline = false, stat = false, noPatch = false, nameOnly = false;
    const revs = [];
    for (const o of opts) {
      if (o === '--oneline') oneline = true;
      else if (o === '--stat') stat = true;
      else if (o === '-s' || o === '--no-patch') noPatch = true;
      else if (o === '--name-only') nameOnly = true;
      else if (o.startsWith('--format=') || o.startsWith('--pretty=')) fmt = o.replace(/^--(format|pretty)=/, '').replace(/^t?format:/, '');
      else if (o.startsWith('-')) return { err: `fatal: the practice terminal does not support 'git show ${o}'\n`, code: 128 };
      else revs.push(o);
    }
    if (!revs.length) { if (headId(repo) == null) return { err: "fatal: your current branch 'main' does not have any commits yet\n".replace('main', repo.head), code: 128 }; revs.push('HEAD'); }
    let out = '';
    for (const r of revs) {
      const colon = r.indexOf(':');
      if (colon >= 0) {
        const rev = r.slice(0, colon) || null, path = r.slice(colon + 1).replace(/^\.\//, ctx.relArg('.') ? ctx.relArg('.') + '/' : '');
        const tree = rev == null ? ctx.repo.index : (() => { const id = resolveRev(repo, rev); return id == null ? null : treeOf(repo, id); })();
        if (!tree) return badRev(rev);
        if (!tree.has(path)) {
          if ([...tree.keys()].some((p) => p.startsWith(path + '/') || path === '')) { const pre = path ? path + '/' : ''; out += `tree ${r}\n\n` + [...new Set([...tree.keys()].filter((p) => p.startsWith(pre)).map((p) => { const rest = p.slice(pre.length); return rest.includes('/') ? rest.split('/')[0] + '/' : rest; }))].sort(cmpC).join('\n') + '\n'; continue; }
          return { err: `fatal: path '${path}' does not exist in '${rev || 'the index'}'\n`, code: 128 };
        }
        out += tree.get(path);
        continue;
      }
      const tag = repo.tags[r];
      if (tag && tag.id) out += oneline ? `tag ${r}\n\n${tag.msg}` : `tag ${r}\nTagger: ${tag.tagger.name} <${tag.tagger.email}>\nDate:   ${GIT_DATE}\n\n${tag.msg}\n`;
      const id = resolveRev(repo, r);
      if (id == null) return badRev(r);
      const c = commitOf(repo, id);
      let head = oneline ? `${short(id)} ${subjectOf(c.msg)}\n` : fmt != null ? formatCommit(repo, id, fmt) + '\n' : mediumHeader(repo, id, false);
      out += head;
      if (noPatch || c.parents.length > 1) continue;
      const ch = treeDiff(parentTree(repo, id), c.tree, true);
      const lead = oneline || fmt != null ? '' : '\n';
      if (nameOnly) out += lead.replace('\n', '') + ch.map((x) => x.path + '\n').join('');
      else if (stat) out += lead + diffstat(ch);
      else if (ch.length) out += lead + patch(ch);
    }
    return { out };
  };

  GIT.diff = (ctx) => {
    const { sh, root, repo, opts } = ctx;
    let cached = false, stat = false, nameOnly = false, nameStatus = false, short1 = false;
    const rest = [];
    for (const o of opts) {
      if (o === '--cached' || o === '--staged') cached = true;
      else if (o === '--stat') stat = true;
      else if (o === '--name-only') nameOnly = true;
      else if (o === '--name-status') nameStatus = true;
      else if (o === '--shortstat') short1 = true;
      else if (o === '--check' || o === '--no-color' || o === '--exit-code' || o === '--quiet') { /* accepted */ }
      else if (o.startsWith('-') && o !== '--') return { err: `fatal: the practice terminal does not support 'git diff ${o}'\n`, code: 128 };
      else rest.push(o);
    }
    const rp = revsAndPaths(ctx, rest);
    if (rp.error) return rp.error;
    const wtTracked = (keys) => { const wt = workTree(sh, root), m = new Map(); for (const p of keys) if (wt.has(p)) m.set(p, wt.get(p)); return m; };
    let from, to;
    const revs = rp.revs;
    if (revs.length === 1 && revs[0].includes('...')) { const [a, b] = revs[0].split('...').map((x) => resolveRev(repo, x || 'HEAD')); from = treeOf(repo, mergeBase(repo, a, b)); to = treeOf(repo, b); }
    else if (revs.length === 1 && revs[0].includes('..')) { const [a, b] = revs[0].split('..').map((x) => resolveRev(repo, x || 'HEAD')); from = treeOf(repo, a); to = treeOf(repo, b); }
    else if (revs.length === 2) { from = treeOf(repo, resolveRev(repo, revs[0])); to = treeOf(repo, resolveRev(repo, revs[1])); }
    else if (cached) { from = revs.length ? treeOf(repo, resolveRev(repo, revs[0])) : headTree(repo); to = repo.index; }
    else if (revs.length === 1) { from = treeOf(repo, resolveRev(repo, revs[0])); to = wtTracked(repo.index.keys()); }
    else { from = new Map([...repo.index].filter(([p]) => !repo.unmerged.has(p))); to = wtTracked(from.keys()); }
    const inPaths = (p) => !rp.paths.length || rp.paths.some((pr) => pr === '' || p === pr || p.startsWith(pr + '/'));
    const renames = !(revs.length === 0 && !cached);
    let changes = treeDiff(from, to, renames).filter((c) => inPaths(c.path) || (c.from && inPaths(c.from)));
    if (!revs.length && !cached && repo.unmerged.size) {
      // Unmerged paths: one "U" entry, plus the working file against our side when they differ.
      const wt = workTree(sh, root);
      for (const [p, u] of [...repo.unmerged].filter(([p]) => inPaths(p))) {
        changes.push({ path: p, status: 'U' });
        if (u.ours != null && wt.has(p) && wt.get(p) !== u.ours) changes.push({ path: p, status: 'M', old: u.ours, new: wt.get(p), unmerged: true });
      }
      changes.sort((a, b) => cmpC(a.path, b.path) || (a.status === 'U' ? -1 : 1));
    }
    if (changes.some((c) => c.status === 'U') && !nameOnly && !nameStatus && !stat && !short1) {
      return { out: patch(changes.filter((c) => c.status !== 'U' && !c.unmerged)) + changes.filter((c) => c.status === 'U').map((c) => (changes.some((x) => x.unmerged && x.path === c.path) ? combinedDiff(repo.unmerged.get(c.path), workTree(sh, root).get(c.path), c.path) : `* Unmerged path ${c.path}\n`)).join('') };
    }
    if (stat && changes.some((c) => c.status === 'U')) {
      const real = changes.filter((c) => c.status !== 'U');
      const rows = countChanges(real), nameW = Math.max(...changes.map((c) => c.path.length)), numW = Math.max(1, ...rows.map((r) => String(r.ins + r.del).length));
      let out = '';
      for (const c of changes) {
        if (c.status === 'U') { out += ` ${c.path.padEnd(nameW)} | Unmerged\n`; continue; }
        const r = rows.find((x) => x.path === c.path && x.status === c.status);
        out += ` ${c.path.padEnd(nameW)} | ${String(r.ins + r.del).padStart(numW)}${r.ins + r.del ? ' ' : ''}${'+'.repeat(r.ins)}${'-'.repeat(r.del)}\n`;
      }
      return { out: out + (rows.length ? statLine(rows.length, rows.reduce((t, r) => t + r.ins, 0), rows.reduce((t, r) => t + r.del, 0)) : '') };
    }
    if (nameOnly) return { out: changes.map((c) => c.path + '\n').join('') };
    if (nameStatus) return { out: changes.map((c) => (c.status === 'R' ? `R100\t${c.from}\t${c.path}\n` : `${c.status}\t${c.path}\n`)).join('') };
    if (short1) return { out: shortstat(changes) };
    if (stat) return { out: diffstat(changes) };
    return { out: patch(changes) };
  };

  GIT.branch = (ctx) => {
    const { sh, root, repo, opts, quiet } = ctx;
    const names = opts.filter((a, k) => !a.startsWith('-') && !['-u', '--set-upstream-to'].includes(opts[k - 1]));
    const cur = headName(repo);
    if (opts.includes('--show-current')) return { out: cur ? cur + '\n' : '' };
    if (opts.includes('-d') || opts.includes('-D') || opts.includes('--delete')) {
      let out = '', err = '', code = 0;
      for (const n of names) {
        if (opts.includes('-r')) {
          if (repo.remoteRefs[n] == null) { err += `error: remote-tracking branch '${n}' not found\n`; code = 1; continue; }
          out += `Deleted remote-tracking branch ${n} (was ${short(repo.remoteRefs[n])}).\n`; delete repo.remoteRefs[n]; continue;
        }
        if (repo.refs[n] == null) { err += `error: branch '${n}' not found\n`; code = 1; continue; }
        if (n === cur) { err += `error: cannot delete branch '${n}' used by worktree at '${root}'\n`; code = 1; continue; }
        const up = repo.upstream[n], target = up && repo.remoteRefs[`${up.remote}/${up.merge}`] != null ? repo.remoteRefs[`${up.remote}/${up.merge}`] : headId(repo);
        if (!opts.includes('-D') && !isAncestor(repo, repo.refs[n], target)) { err += `error: the branch '${n}' is not fully merged.\nIf you are sure you want to delete it, run 'git branch -D ${n}'\n`; code = 1; continue; }
        out += `Deleted branch ${n} (was ${short(repo.refs[n])}).\n`;
        delete repo.refs[n]; delete repo.upstream[n];
      }
      return { out: quiet ? '' : out, err, code };
    }
    if (opts.includes('-m') || opts.includes('-M')) {
      const [a, b] = names.length === 1 ? [cur, names[0]] : names;
      if (repo.refs[a] === undefined && a !== cur) return { err: `error: refname refs/heads/${a} not found\nfatal: branch rename failed\n`, code: 128 };
      if (repo.refs[b] != null && !opts.includes('-M')) return { err: `fatal: a branch named '${b}' already exists\n`, code: 128 };
      repo.refs[b] = repo.refs[a]; delete repo.refs[a];
      if (repo.upstream[a]) { repo.upstream[b] = repo.upstream[a]; delete repo.upstream[a]; }
      if (repo.head === a && repo.detached == null) repo.head = b;
      return {};
    }
    const upTo = ctx.valueOf('-u', '--set-upstream-to');
    if (upTo !== undefined) {
      const b = names[0] || cur;
      const rr = upTo.replace(/^remotes\//, ''), slash = rr.indexOf('/');
      if (repo.remoteRefs[rr] == null) return { err: `fatal: the requested upstream branch '${upTo}' does not exist\n`, code: 128 };
      repo.upstream[b] = { remote: rr.slice(0, slash), merge: rr.slice(slash + 1) };
      return { out: `branch '${b}' set up to track '${rr}'.\n` };
    }
    if (opts.includes('--unset-upstream')) { delete repo.upstream[names[0] || cur]; return {}; }
    const listing = !names.length || opts.includes('--list') || opts.includes('-l') || opts.includes('-a') || opts.includes('-r') || opts.includes('--merged') || opts.includes('--no-merged');
    if (listing) {
      const pats = opts.includes('--list') || opts.includes('-l') ? names.map((g) => globToRe(g)) : [];
      const v = opts.includes('-v') || opts.includes('-vv'), vv = opts.includes('-vv');
      let rows = [];
      if (!opts.includes('-r')) {
        if (repo.detached != null) rows.push({ cur: true, name: `(HEAD detached at ${short(repo.detachedFrom || repo.detached)})`, id: repo.detached });
        for (const n of Object.keys(repo.refs).filter((x) => repo.refs[x] != null).sort(cmpC)) rows.push({ cur: n === cur, name: n, id: repo.refs[n], local: true });
      }
      if (opts.includes('-a') || opts.includes('-r')) {
        const pre = opts.includes('-a') ? 'remotes/' : '';
        for (const r of Object.keys(repo.remotes).sort(cmpC)) {
          if (repo.remoteHead[r] && repo.remoteRefs[r + '/' + repo.remoteHead[r]] != null) rows.push({ name: `${pre}${r}/HEAD`, sym: `${r}/${repo.remoteHead[r]}`, id: repo.remoteRefs[r + '/' + repo.remoteHead[r]], match: `${r}/HEAD` });
          for (const n of Object.keys(repo.remoteRefs).filter((x) => x.startsWith(r + '/')).sort(cmpC)) rows.push({ name: pre + n, id: repo.remoteRefs[n], match: n });
        }
      }
      if (pats.length) rows = rows.filter((r) => pats.some((re) => re.test(r.match || r.name)));
      const mergedInto = opts.includes('--merged') || opts.includes('--no-merged') ? headId(repo) : null;
      if (mergedInto != null) rows = rows.filter((r) => isAncestor(repo, r.id, mergedInto) === opts.includes('--merged'));
      const w = Math.max(0, ...rows.filter((r) => !r.sym).map((r) => r.name.length));
      return { out: rows.map((r) => {
        if (r.sym) return `  ${r.name} -> ${r.sym}\n`;
        if (!v) return `${r.cur ? '* ' : '  '}${r.name}\n`;
        let track = '';
        if (vv && r.local && repo.upstream[r.name]) {
          const t = trackingInfo(repo, r.name);
          track = `[${t.name}${t.gone ? ': gone' : t.ahead || t.behind ? ': ' + [t.ahead ? `ahead ${t.ahead}` : '', t.behind ? `behind ${t.behind}` : ''].filter(Boolean).join(', ') : ''}] `;
        } else if (!vv && r.local && repo.upstream[r.name]) {
          const t = trackingInfo(repo, r.name);
          if (t.gone) track = '[gone] '; else if (t.ahead || t.behind) track = `[${[t.ahead ? `ahead ${t.ahead}` : '', t.behind ? `behind ${t.behind}` : ''].filter(Boolean).join(', ')}] `;
        }
        return `${r.cur ? '* ' : '  '}${r.name.padEnd(w)} ${short(r.id)} ${track}${subjectOf(commitOf(repo, r.id).msg)}\n`;
      }).join('') };
    }
    const n = names[0], startArg = names[1];
    if (headId(repo) == null && !startArg) return { err: `fatal: not a valid object name: '${repo.head}'\n`, code: 128 };
    if (!/^[\w.\/-]+$/.test(n) || n.startsWith('-') || n.endsWith('/') || n.includes('..') || n.endsWith('.lock')) return { err: `fatal: '${n}' is not a valid branch name\n`, code: 128 };
    if (repo.refs[n] != null && !opts.includes('-f')) return { err: `fatal: a branch named '${n}' already exists\n`, code: 128 };
    const start = startArg ? resolveRev(repo, startArg) : headId(repo);
    if (start == null) return { err: `fatal: not a valid object name: '${startArg}'\n`, code: 128 };
    repo.refs[n] = start;
    const rr = startArg && repo.remoteRefs[startArg.replace(/^remotes\//, '')] != null ? startArg.replace(/^remotes\//, '') : null;
    if (rr && !opts.includes('--no-track')) { const s = rr.indexOf('/'); repo.upstream[n] = { remote: rr.slice(0, s), merge: rr.slice(s + 1) }; return { out: quiet ? '' : `branch '${n}' set up to track '${rr}'.\n` }; }
    void sh;
    return {};
  };

  // Switches HEAD to a branch (or detaches it), carrying uncommitted changes like Git does.
  function switchTo(ctx, target, opts2) {
    const { sh, root, repo, quiet } = ctx;
    const fromId = headId(repo), toId = opts2.detach ? target : repo.refs[target] ?? null;
    const from = headTree(repo), to = treeOf(repo, toId), wt = workTree(sh, root);
    const dirty = dirtyPaths(sh, root, repo);
    const verb = opts2.verb;
    const blocked = [...dirty].filter((p) => from.get(p) !== to.get(p) && !(repo.index.get(p) === to.get(p) && wt.get(p) === to.get(p))).sort(cmpC);
    if (blocked.length) return { err: `error: Your local changes to the following files would be overwritten by ${verb}:\n${blocked.map((p) => '\t' + p + '\n').join('')}Please commit your changes or stash them before you switch branches.\nAborting\n`, code: 1 };
    const untrackedHit = untrackedFiles(sh, root, repo, wt).filter((p) => to.has(p) && !from.has(p));
    if (untrackedHit.length) return { err: `error: The following untracked working tree files would be overwritten by ${verb}:\n${untrackedHit.map((p) => '\t' + p + '\n').join('')}Please move or remove them before you switch branches.\nAborting\n`, code: 1 };
    const keepIdx = new Map(), keepWt = new Map();
    for (const p of dirty) { keepIdx.set(p, repo.index.get(p)); keepWt.set(p, wt.get(p)); }
    checkoutTree(sh, root, repo, from, to);
    for (const p of dirty) {
      if (keepIdx.get(p) == null) repo.index.delete(p); else repo.index.set(p, keepIdx.get(p));
      if (keepWt.get(p) == null) { if (sh.fs.has(root + '/' + p)) removeFile(sh, root, root + '/' + p); } else writeFile(sh, root + '/' + p, keepWt.get(p));
    }
    const fromName = repo.detached != null ? repo.detached : repo.head;
    const wasDetached = repo.detached != null;
    if (opts2.detach) { repo.detached = toId; repo.detachedFrom = toId; } else { repo.detached = null; repo.head = target; }
    repo.reflog.push({ id: toId, msg: `checkout: moving from ${fromName} to ${opts2.label || target}` });
    let out = '', err = '';
    if (!quiet) {
      if (!opts2.noMerge) out += localChanges(sh, root, repo, to);
      if (wasDetached && fromId !== toId) err += `Previous HEAD position was ${short(fromId)} ${subjectOf(commitOf(repo, fromId).msg)}\n`;
      if (opts2.detach) err += `HEAD is now at ${short(toId)} ${subjectOf(commitOf(repo, toId).msg)}\n`;
      else {
        out += trackingText(repo, target);
        err += opts2.created ? `Switched to a new branch '${target}'\n` : `Switched to branch '${target}'\n`;
      }
    }
    return { out, err };
  }
  function createAndSwitch(ctx, name, startArg, force, viaCheckout) {
    const { repo } = ctx;
    if (repo.refs[name] != null && !force) return { err: `fatal: a branch named '${name}' already exists\n`, code: 128 };
    const start = startArg ? resolveRev(repo, startArg) : headId(repo);
    if (startArg && start == null) return { err: `fatal: '${startArg}' is not a commit and a branch '${name}' cannot be created from it\n`, code: 128 };
    if (start == null) { repo.refs[name] = null; const fromName = repo.head; repo.head = name; void fromName; return { err: ctx.quiet ? '' : `Switched to a new branch '${name}'\n` }; }
    const old = repo.refs[name];
    repo.refs[name] = start;
    const r = switchTo(ctx, name, { verb: 'checkout', created: true, noMerge: !startArg && !viaCheckout });
    if (r.code) { if (old === undefined) delete repo.refs[name]; else repo.refs[name] = old; return r; }
    const rr = startArg && repo.remoteRefs[startArg.replace(/^remotes\//, '')] != null ? startArg.replace(/^remotes\//, '') : null;
    if (rr) { const s = rr.indexOf('/'); repo.upstream[name] = { remote: rr.slice(0, s), merge: rr.slice(s + 1) }; r.out = (ctx.quiet ? '' : `branch '${name}' set up to track '${rr}'.\n`) + (r.out || ''); }
    return r;
  }
  function previousBranch(repo) {
    for (let k = repo.reflog.length - 1; k >= 0; k--) { const m = /^checkout: moving from (\S+) to /.exec(repo.reflog[k].msg); if (m) return m[1]; }
    return null;
  }
  function remoteDwim(ctx, name) {
    const { repo } = ctx;
    const hits = Object.keys(repo.remoteRefs).filter((r) => r.slice(r.indexOf('/') + 1) === name);
    if (hits.length !== 1) return null;
    return createAndSwitch(ctx, name, hits[0], false);
  }
  GIT.switch = (ctx) => {
    const { repo, opts } = ctx;
    if (repo.merge) return { err: 'fatal: cannot switch branch while merging\nConsider "git merge --quit" or "git worktree add".\n', code: 128 };
    const pos = opts.filter((a) => !a.startsWith('-') || a === '-');
    const c = opts.includes('-c') || opts.includes('--create'), C = opts.includes('-C') || opts.includes('--force-create');
    if (c || C) return createAndSwitch(ctx, pos[0], pos[1], C);
    let name = pos[0];
    if (!name) return { err: 'fatal: missing branch or commit argument\n', code: 128 };
    if (name === '-') { name = previousBranch(repo); if (!name) return { err: 'fatal: invalid reference: @{-1}\n', code: 128 }; if (/^[0-9a-f]{40}$/.test(name)) return switchTo(ctx, name, { verb: 'checkout', detach: true, label: name }); }
    if (opts.includes('--detach') || opts.includes('-d')) { const id = resolveRev(repo, name); if (id == null) return { err: `fatal: invalid reference: ${name}\n`, code: 128 }; return switchTo(ctx, id, { verb: 'checkout', detach: true, label: name }); }
    if (repo.refs[name] === undefined) {
      const d = remoteDwim(ctx, name); if (d) return d;
      if (repo.remoteRefs[name] != null) return { err: `fatal: a branch is expected, got remote branch '${name}'\n`, code: 128 };
      if (repo.tags[name]) return { err: `fatal: a branch is expected, got tag '${name}'\nhint: If you want to detach HEAD at the commit, try again with the --detach option.\n`, code: 128 };
      if (resolveRev(repo, name) != null) return { err: `fatal: a branch is expected, got commit '${name}'\nhint: If you want to detach HEAD at the commit, try again with the --detach option.\n`, code: 128 };
      return { err: `fatal: invalid reference: ${name}\n`, code: 128 };
    }
    if (name === repo.head && repo.detached == null) return alreadyOn(ctx, name);
    return switchTo(ctx, name, { verb: 'checkout' });
  };
  function alreadyOn(ctx, name) {
    ctx.repo.reflog.push({ id: headId(ctx.repo), msg: `checkout: moving from ${name} to ${name}` });
    if (ctx.quiet) return {};
    return { out: localChanges(ctx.sh, ctx.root, ctx.repo, headTree(ctx.repo)) + trackingText(ctx.repo, name), err: `Already on '${name}'\n` };
  }
  // What `git switch` lists after switching: the working tree against the new HEAD (name-status).
  function localChanges(sh, root, repo, tree) {
    const wt = workTree(sh, root), out = [];
    for (const p of [...new Set([...tree.keys(), ...repo.index.keys(), ...repo.unmerged.keys()])].sort(cmpC)) {
      if (repo.unmerged.has(p)) { out.push(`U\t${p}\n`); continue; }
      const t = tree.get(p), w = repo.index.has(p) ? wt.get(p) : undefined;
      if (t === w) continue;
      out.push(`${t == null ? 'A' : w == null ? 'D' : 'M'}\t${p}\n`);
    }
    return out.join('');
  }
  GIT.checkout = (ctx) => {
    const { sh, root, repo, opts, relArg } = ctx;
    const dd = opts.indexOf('--');
    const b = opts.includes('-b'), B = opts.includes('-B');
    const pos = (dd >= 0 ? opts.slice(0, dd) : opts).filter((a) => !a.startsWith('-') || a === '-');
    if (b || B) return createAndSwitch(ctx, pos[0], pos[1], B, !(opts.length === 2 && opts[0] === '-b'));
    const paths = dd >= 0 ? opts.slice(dd + 1) : null;
    if (paths || (pos[0] && repo.refs[pos[0]] === undefined && resolveRev(repo, pos[0]) == null && !Object.keys(repo.remoteRefs).some((r) => r.endsWith('/' + pos[0])))) {
      // git checkout [<rev>] -- <paths>: copy files from a commit (or the index) into the working tree.
      const src = paths && pos[0] ? resolveRev(repo, pos[0]) : null;
      if (paths && pos[0] && src == null) return badRev(pos[0]);
      const list = paths || pos;
      const tree = src != null ? treeOf(repo, src) : repo.index;
      for (const f of list) {
        const rel = relArg(f), hits = [...tree.keys()].filter((p) => rel === '' || p === rel || p.startsWith(rel + '/'));
        if (!hits.length) return { err: `error: pathspec '${f}' did not match any file(s) known to git\n`, code: 1 };
        for (const p of hits) { writeFile(sh, root + '/' + p, tree.get(p)); if (src != null) repo.index.set(p, tree.get(p)); }
      }
      return {};
    }
    let name = pos[0];
    if (!name) return {};
    if (name === '-') { name = previousBranch(repo); if (!name) return { err: 'error: pathspec \'-\' did not match any file(s) known to git\n', code: 1 }; }
    if (repo.refs[name] !== undefined) {
      if (name === repo.head && repo.detached == null) return alreadyOn(ctx, name);
      return switchTo(ctx, name, { verb: 'checkout' });
    }
    const d = remoteDwim(ctx, name); if (d) return d;
    const id = resolveRev(repo, name);
    return switchTo(ctx, id, { verb: 'checkout', detach: true, label: name });
  };

  // Shared by merge, pull and the end of a merge commit.
  function mergeLabel(repo, arg) {
    if (repo.refs[arg] != null) return `branch '${arg}'`;
    if (repo.remoteRefs[arg.replace(/^remotes\//, '')] != null) return `remote-tracking branch '${arg}'`;
    if (repo.tags[arg]) return `tag '${arg}'`;
    return `commit '${arg}'`;
  }
  function doMerge(ctx, theirs, label, o) {
    const { sh, root, repo, quiet } = ctx;
    const cur = headId(repo);
    const msgBase = o.msg != null ? o.msg : `Merge ${label}${repo.detached == null && repo.head !== 'main' && repo.head !== 'master' && !o.noInto ? ` into ${repo.head}` : ''}`;
    if (isAncestor(repo, theirs, cur)) return { out: quiet ? '' : o.squash ? 'Already up to date. (nothing to squash)\n' : 'Already up to date.\n' };
    const ff = cur == null || isAncestor(repo, cur, theirs);
    if (!ff && mergeBase(repo, cur, theirs) == null) return { err: 'fatal: refusing to merge unrelated histories\n', code: 128 };
    const B = treeOf(repo, cur == null ? null : mergeBase(repo, cur, theirs)), O = headTree(repo), T = treeOf(repo, theirs);
    if (!(ff && !o.noFf) && stagedPaths(repo).length) return { err: `error: Your local changes to the following files would be overwritten by merge:\n  ${stagedPaths(repo).sort(cmpC).join(' ')}\nMerge with strategy ort failed.\n`, code: 2 };
    const plan = ff && !o.noFf ? { tree: T, conflicts: [], messages: [] } : mergeTrees(B, O, T, 'HEAD', o.theirsLabel);
    // Refuse when uncommitted changes would be overwritten.
    const touched = new Set(treeDiff(O, plan.tree, false).map((c) => c.path).concat(plan.conflicts.map((c) => c.path)));
    const dirty = [...blockingPaths(sh, root, repo)].filter((p) => touched.has(p)).sort(cmpC);
    const isFf = ff && !o.noFf, tailMsg = isFf ? '' : 'Merge with strategy ort failed.\n', upd = isFf && !quiet && !o.squash ? `Updating ${short(cur)}..${short(theirs)}\n` : '';
    if (dirty.length) return { out: upd, err: `error: Your local changes to the following files would be overwritten by merge:\n${dirty.map((p) => '\t' + p + '\n').join('')}Please commit your changes or stash them before you merge.\nAborting\n` + tailMsg, code: isFf ? 1 : 2 };
    const wt = workTree(sh, root);
    const unt = untrackedFiles(sh, root, repo, wt).filter((p) => touched.has(p) && !O.has(p));
    if (unt.length) return { out: upd, err: `error: The following untracked working tree files would be overwritten by merge:\n${unt.map((p) => '\t' + p + '\n').join('')}Please move or remove them before you merge.\nAborting\n` + tailMsg, code: isFf ? 1 : 2 };
    const reflogWho = o.reflogWho || `merge ${o.arg}`;
    if (ff && !o.noFf) {
      if (o.squash) {
        checkoutTree(sh, root, repo, O, T);
        repo.squash = { msg: '' };
        return { out: quiet ? '' : `Updating ${short(cur)}..${short(theirs)}\nFast-forward\nSquash commit -- not updating HEAD\n` + diffstat(treeDiff(O, T, true)) + modeLines(treeDiff(O, T, true)) };
      }
      checkoutTree(sh, root, repo, O, T);
      repo.origHead = cur;
      moveHead(repo, theirs, `${reflogWho}: Fast-forward`);
      if (cur == null) return {};
      return { out: quiet ? '' : `Updating ${short(cur)}..${short(theirs)}\nFast-forward\n` + diffstat(treeDiff(O, T, true)) + modeLines(treeDiff(O, T, true)) };
    }
    if (o.ffOnly) return { err: 'fatal: Not possible to fast-forward, aborting.\n', code: 128 };
    let out = plan.messages.join('');
    checkoutTree(sh, root, repo, O, plan.tree);
    if (plan.conflicts.length) {
      for (const c of plan.conflicts) {
        repo.index.delete(c.path);
        repo.unmerged.set(c.path, { base: c.base, ours: c.ours, theirs: c.theirs });
        writeFile(sh, root + '/' + c.path, c.text);
      }
      repo.origHead = cur;
      if (o.squash) { repo.squash = { msg: '' }; return { out: out + 'Squash commit -- not updating HEAD\nAutomatic merge failed; fix conflicts and then commit the result.\n', code: 1 }; }
      repo.merge = { theirs, msg: `${msgBase}\n\n# Conflicts:\n${plan.conflicts.map((c) => `#\t${c.path}\n`).join('')}` };
      return { out: out + 'Automatic merge failed; fix conflicts and then commit the result.\n', code: 1 };
    }
    if (o.squash) { repo.squash = { msg: '' }; return { out: quiet ? '' : out + 'Squash commit -- not updating HEAD\nAutomatic merge went well; stopped before committing as requested\n' }; }
    const id = makeCommit(sh, repo, plan.tree, [cur, theirs], cleanMessage(msgBase));
    repo.origHead = cur;
    moveHead(repo, id, `${reflogWho}: Merge made by the 'ort' strategy.`);
    const ch = treeDiff(O, plan.tree, true);
    return { out: quiet ? out.split('\n').filter((l) => !l.startsWith('Auto-merging')).join('\n') : out + "Merge made by the 'ort' strategy.\n" + diffstat(ch) + modeLines(ch) };
  }
  GIT.merge = (ctx) => {
    const { sh, root, repo, opts } = ctx;
    if (opts.includes('--abort')) {
      if (!repo.merge) return { err: 'fatal: There is no merge to abort (MERGE_HEAD missing).\n', code: 128 };
      const H = headTree(repo), wt = workTree(sh, root);
      for (const p of new Set([...repo.unmerged.keys(), ...treeDiff(H, repo.index, false).map((c) => c.path)])) { if (H.has(p)) writeFile(sh, root + '/' + p, H.get(p)); else if (wt.has(p)) removeFile(sh, root, root + '/' + p); }
      repo.index = new Map(H); repo.unmerged.clear(); repo.merge = null;
      return {};
    }
    if (opts.includes('--continue')) { if (!repo.merge) return { err: 'fatal: There is no merge in progress (MERGE_HEAD missing).\n', code: 128 }; return GIT.commit({ ...ctx, opts: ['--no-edit'] }); }
    if (repo.merge) return { err: repo.unmerged.size ? "error: Merging is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.\n" : 'fatal: You have not concluded your merge (MERGE_HEAD exists).\nPlease, commit your changes before you merge.\n', code: 128 };
    let msg = null;
    const names = [];
    for (let k = 0; k < opts.length; k++) {
      if (opts[k] === '-m') msg = opts[++k];
      else if (opts[k].startsWith('--message=')) msg = opts[k].slice(10);
      else if (!opts[k].startsWith('-')) names.push(opts[k]);
    }
    let name = names[0];
    if (!name) {
      const up = repo.detached == null && repo.upstream[repo.head];
      if (!up) return { err: 'fatal: No remote for the current branch.\n', code: 128 };
      name = `${up.remote}/${up.merge}`;
    }
    if (names.length > 1) return { err: 'git: merging several branches at once is not simulated in the practice terminal\n', code: 1 };
    const theirs = resolveRev(repo, name);
    if (theirs == null) return { err: `merge: ${name} - not something we can merge\n`, code: 1 };
    return doMerge(ctx, theirs, mergeLabel(repo, name), { msg, arg: name, theirsLabel: name, noFf: opts.includes('--no-ff'), ffOnly: opts.includes('--ff-only'), squash: opts.includes('--squash') });
  };

  GIT.restore = ({ sh, root, repo, opts, relArg }) => {
    let staged = false, worktree = false, source = null;
    const files = [];
    for (let k = 0; k < opts.length; k++) {
      const o = opts[k];
      if (o === '--staged' || o === '-S') staged = true;
      else if (o === '--worktree' || o === '-W') worktree = true;
      else if (o === '-SW' || o === '-WS') { staged = true; worktree = true; }
      else if (o === '--source' || o === '-s') source = opts[++k];
      else if (o.startsWith('--source=')) source = o.slice(9);
      else if (o === '--') continue;
      else if (o.startsWith('-')) return { err: `error: unknown option \`${o.replace(/^-+/, '')}'\n`, code: 129 };
      else files.push(o);
    }
    if (!staged) worktree = true;
    if (!files.length) return { err: 'fatal: you must specify path(s) to restore\n', code: 128 };
    let src;
    if (source != null) { const id = resolveRev(repo, source); if (id == null) return { err: `fatal: could not resolve ${source}\n`, code: 128 }; src = treeOf(repo, id); }
    else src = staged ? headTree(repo) : repo.index;
    for (const f of files) {
      const rel = relArg(f), scope = (p) => rel === '' || p === rel || p.startsWith(rel + '/');
      if (worktree && !staged && source == null) {
        const un = [...repo.unmerged.keys()].filter(scope);
        if (un.length) return { err: un.map((p) => `error: path '${p}' is unmerged\n`).join(''), code: 1 };
      }
      const known = new Set([...src.keys()].filter(scope));
      if (staged) [...repo.index.keys()].filter(scope).forEach((p) => known.add(p));
      if (worktree) [...repo.index.keys()].filter(scope).forEach((p) => known.add(p));
      if (!known.size) return { err: `error: pathspec '${f}' did not match any file(s) known to git\n`, code: 1 };
      for (const p of known) {
        if (staged) { if (src.has(p)) repo.index.set(p, src.get(p)); else repo.index.delete(p); }
        if (worktree) { if (src.has(p)) writeFile(sh, root + '/' + p, src.get(p)); else if (sh.fs.has(root + '/' + p)) removeFile(sh, root, root + '/' + p); }
      }
    }
    return {};
  };

  function unstagedList(sh, root, repo) {
    const wt = workTree(sh, root);
    return [...repo.index.keys()].sort(cmpC).filter((p) => wt.get(p) !== repo.index.get(p)).map((p) => `${wt.has(p) ? 'M' : 'D'}\t${p}\n`).join('');
  }
  GIT.reset = (ctx) => {
    const { sh, root, repo, opts, quiet, relArg } = ctx;
    const mode = opts.includes('--hard') ? 'hard' : opts.includes('--soft') ? 'soft' : opts.includes('--merge') || opts.includes('--keep') ? 'hard' : 'mixed';
    const dd = opts.indexOf('--');
    const pos = (dd >= 0 ? opts.slice(0, dd) : opts).filter((a) => !a.startsWith('-'));
    let paths = dd >= 0 ? opts.slice(dd + 1) : [];
    let rev = 'HEAD';
    if (pos.length) {
      if (resolveRev(repo, pos[0]) != null && dd < 0 ? !(sh.fs.has(norm(sh, pos[0])) && pos.length === 1 && repo.refs[pos[0]] === undefined && !/[~^@]/.test(pos[0]) && resolveRev(repo, pos[0]) == null) : resolveRev(repo, pos[0]) != null) { rev = pos[0]; paths = paths.concat(pos.slice(1)); }
      else if (dd >= 0) return badRev(pos[0]);
      else if (!sh.fs.has(norm(sh, pos[0])) && ![...repo.index.keys(), ...headTree(repo).keys()].some((p) => p === relArg(pos[0]) || p.startsWith(relArg(pos[0]) + '/'))) return badRev(pos[0]);
      else paths = pos;
    }
    const target = rev === 'HEAD' && headId(repo) == null ? null : resolveRev(repo, rev);
    if (target == null && headId(repo) != null) return badRev(rev);
    if (target == null && !paths.length) {
      // No commits yet: unstage everything (and, with --hard, delete the staged files).
      if (mode === 'hard') for (const p of repo.index.keys()) if (sh.fs.has(root + '/' + p)) removeFile(sh, root, root + '/' + p);
      if (mode !== 'soft') repo.index = new Map();
      return {};
    }
    if (paths.length) {
      if (mode !== 'mixed') return { err: `fatal: Cannot do ${mode} reset with paths.\n`, code: 128 };
      const tree = treeOf(repo, target);
      for (const f of paths) {
        const rel = relArg(f), scope = (p) => rel === '' || p === rel || p.startsWith(rel + '/');
        for (const p of new Set([...repo.index.keys(), ...tree.keys(), ...repo.unmerged.keys()].filter(scope))) { repo.unmerged.delete(p); if (tree.has(p)) repo.index.set(p, tree.get(p)); else repo.index.delete(p); }
      }
      const list = unstagedList(sh, root, repo);
      return { out: quiet || !list ? '' : 'Unstaged changes after reset:\n' + list };
    }
    const old = headId(repo), T = treeOf(repo, target);
    if (mode === 'hard') {
      const wt = workTree(sh, root);
      const involved = new Set([...repo.index.keys(), ...headTree(repo).keys(), ...repo.unmerged.keys()]);
      for (const p of involved) if (!T.has(p) && wt.has(p)) removeFile(sh, root, root + '/' + p);
      for (const [p, d] of T) if (wt.get(p) !== d) writeFile(sh, root + '/' + p, d);
    }
    if (mode !== 'soft') { repo.index = new Map(T); repo.unmerged.clear(); }
    repo.merge = null; repo.squash = null;
    if (old != null) { repo.origHead = old; moveHead(repo, target, `reset: moving to ${rev}`); }
    if (mode === 'hard') return { out: quiet ? '' : `HEAD is now at ${short(target)} ${subjectOf(commitOf(repo, target).msg)}\n` };
    if (mode === 'mixed') { const list = unstagedList(sh, root, repo); return { out: quiet || !list ? '' : 'Unstaged changes after reset:\n' + list }; }
    return {};
  };

  // Applies the change a commit made (or its inverse) on top of HEAD. Used by revert and cherry-pick.
  function applyCommit(ctx, id, inverse, what) {
    const { sh, root, repo } = ctx;
    if (repo.unmerged.size) return { err: `error: ${what === 'revert' ? 'revert' : 'cherry-pick'} is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: ${what} failed\n`, code: 128 };
    const c = commitOf(repo, id);
    if (c.parents.length > 1) return { err: `error: commit ${id} is a merge but no -m option was given.\nfatal: ${what} failed\n`, code: 128 };
    const P = parentTree(repo, id), C = c.tree, H = headTree(repo);
    if (stagedPaths(repo).length) return { err: `error: your local changes would be overwritten by ${what}.\nhint: commit your changes or stash them to proceed.\nfatal: ${what} failed\n`, code: 128 };
    const plan = inverse ? mergeTrees(C, H, P, 'HEAD', `parent of ${short(id)} (${subjectOf(c.msg)})`) : mergeTrees(P, H, C, 'HEAD', `${short(id)} (${subjectOf(c.msg)})`);
    const touched = new Set(treeDiff(H, plan.tree, false).map((x) => x.path).concat(plan.conflicts.map((x) => x.path)));
    const dirty = [...blockingPaths(sh, root, repo)].filter((p) => touched.has(p)).sort(cmpC);
    if (dirty.length) return { err: `error: Your local changes to the following files would be overwritten by merge:\n${dirty.map((p) => '\t' + p + '\n').join('')}Please commit your changes or stash them before you merge.\nAborting\nfatal: ${what} failed\n`, code: 128 };
    const wt0 = workTree(sh, root);
    const unt = untrackedFiles(sh, root, repo, wt0).filter((p) => touched.has(p) && !H.has(p));
    if (unt.length) return { err: `error: The following untracked working tree files would be overwritten by merge:\n${unt.map((p) => '\t' + p + '\n').join('')}Please move or remove them before you merge.\nAborting\nfatal: ${what} failed\n`, code: 128 };
    if (plan.conflicts.length) return { out: plan.messages.join(''), err: `error: could not ${what} ${short(id)}... ${subjectOf(c.msg)}\nThe practice terminal stops here and leaves your files unchanged: resolving ${what} conflicts is not simulated. Try it in a real terminal.\n`, code: 1 };
    return { tree: plan.tree, H, messages: plan.messages };
  }
  GIT.revert = (ctx) => {
    const { sh, root, repo, opts } = ctx;
    if (opts.includes('--abort') || opts.includes('--continue') || opts.includes('--skip')) return { err: 'error: no cherry-pick or revert in progress\nfatal: revert failed\n', code: 128 };
    const noCommit = opts.includes('-n') || opts.includes('--no-commit');
    const revs = opts.filter((a) => !a.startsWith('-'));
    if (!revs.length) return { err: 'usage: git revert [--[no-]edit] [-n] [-m <parent-number>] [-s] [-S[<keyid>]] <commit>...\n', code: 129 };
    let out = '';
    for (const r of revs) {
      const id = resolveRev(repo, r);
      if (id == null) return { err: `fatal: bad revision '${r}'\n`, code: 128 };
      const res = applyCommit(ctx, id, true, 'revert');
      if (res.code != null) return { out: out + (res.out || ''), err: res.err, code: res.code };
      checkoutTree(sh, root, repo, res.H, res.tree);
      if (noCommit) continue;
      const subj = subjectOf(commitOf(repo, id).msg);
      const title = /^Revert "(.*)"$/.test(subj) ? `Reapply "${/^Revert "(.*)"$/.exec(subj)[1]}"` : `Revert "${subj}"`;
      const nid = makeCommit(sh, repo, res.tree, [headId(repo)], `${title}\n\nThis reverts commit ${id}.\n`);
      moveHead(repo, nid, `revert: ${title}`);
      out += res.messages.join('') + commitSummary(repo, nid, { date: true });
    }
    return { out };
  };
  GIT['cherry-pick'] = (ctx) => {
    const { sh, root, repo, opts } = ctx;
    if (opts.includes('--abort') || opts.includes('--continue') || opts.includes('--skip')) return { err: 'error: no cherry-pick or revert in progress\nfatal: cherry-pick failed\n', code: 128 };
    const noCommit = opts.includes('-n') || opts.includes('--no-commit'), x = opts.includes('-x');
    const ids = [];
    for (const r of opts.filter((a) => !a.startsWith('-'))) {
      if (r.includes('..')) { const [a, b] = r.split('..'); ids.push(...walk(repo, [resolveRev(repo, b || 'HEAD')], [resolveRev(repo, a)]).reverse()); continue; }
      const id = resolveRev(repo, r);
      if (id == null) return { err: `fatal: bad revision '${r}'\n`, code: 128 };
      ids.push(id);
    }
    if (!ids.length) return { err: 'usage: git cherry-pick [--edit] [-n] [-m <parent-number>] [-s] [-x] [--ff] <commit>...\n', code: 129 };
    let out = '';
    for (const id of ids) {
      const res = applyCommit(ctx, id, false, 'cherry-pick');
      if (res.code != null) return { out: out + (res.out || ''), err: res.err, code: res.code };
      if (treeId(res.tree) === treeId(res.H) && !noCommit) return { out, err: `The practice terminal stops here: cherry-picking ${short(id)} would make an empty commit (its change is already on this branch).\n`, code: 1 };
      checkoutTree(sh, root, repo, res.H, res.tree);
      if (noCommit) continue;
      const c = commitOf(repo, id);
      const msg = x ? c.msg.replace(/\n?$/, '\n') + `\n(cherry picked from commit ${id})\n` : c.msg;
      const nid = makeCommit(sh, repo, res.tree, [headId(repo)], msg, c.author);
      moveHead(repo, nid, `cherry-pick: ${subjectOf(msg)}`);
      out += res.messages.join('') + commitSummary(repo, nid, { date: true });
    }
    return { out };
  };

  // The change a commit introduces, used to spot commits a rebase can drop because the
  // same change is already upstream (Git's patch-id).
  function patchKey(repo, id) {
    const c = commitOf(repo, id);
    return JSON.stringify(treeDiff(parentTree(repo, id), c.tree, false).map((x) => [x.path, unifiedHunks(x.old || '', x.new || '').replace(/^@@[^\n]*\n/gm, '@@\n')]));
  }
  function doRebase(ctx, upstreamArg, ontoArg, who) {
    const { sh, root, repo, quiet } = ctx;
    const up = resolveRev(repo, upstreamArg);
    if (up == null) return { err: `fatal: invalid upstream '${upstreamArg}'\n`, code: 128 };
    const onto = ontoArg ? resolveRev(repo, ontoArg) : up;
    if (onto == null) return { err: `fatal: Does not point to a valid commit '${ontoArg}'\n`, code: 128 };
    const wt = workTree(sh, root);
    if ([...repo.index.keys()].some((p) => wt.get(p) !== repo.index.get(p))) return { err: `error: cannot rebase: You have unstaged changes.\n${stagedPaths(repo).length ? 'error: additionally, your index contains uncommitted changes.\n' : ''}error: Please commit or stash them.\n`, code: 1 };
    if (stagedPaths(repo).length) return { err: 'error: cannot rebase: Your index contains uncommitted changes.\nerror: Please commit or stash them.\n', code: 1 };
    const head = headId(repo), branch = headName(repo);
    if (!ontoArg && isAncestor(repo, up, head)) return { out: quiet ? '' : `Current branch ${branch} is up to date.\n` };
    const ontoTree = treeOf(repo, onto), curTree = headTree(repo);
    const clash = untrackedFiles(sh, root, repo, wt).filter((p) => ontoTree.has(p) && !curTree.has(p));
    if (clash.length) return { err: `error: The following untracked working tree files would be overwritten by checkout:\n${clash.map((p) => '\t' + p + '\n').join('')}Please move or remove them before you switch branches.\nAborting\nerror: could not detach HEAD\n`, code: 1 };
    const upstreamKeys = new Set(walk(repo, [up], [head]).filter((id) => commitOf(repo, id).parents.length === 1).map((id) => patchKey(repo, id)));
    const mine = walk(repo, [head], [up]).filter((id) => commitOf(repo, id).parents.length === 1);
    const skipped = mine.filter((id) => upstreamKeys.has(patchKey(repo, id)));
    const todo = mine.filter((id) => !skipped.includes(id)).reverse();
    let warn = skipped.slice().reverse().map((id) => `warning: skipped previously applied commit ${short(id)}\n`).join('');
    if (warn) warn += 'hint: use --reapply-cherry-picks to include skipped commits\nhint: Disable this message with "git config advice.skippedCherryPicks false"\n';
    const prefix = who || 'rebase';
    repo.origHead = head;
    let cur = onto;
    const from = headTree(repo);
    repo.reflog.push({ id: onto, msg: `${prefix} (start): checkout ${ontoArg || upstreamArg}` });
    for (const id of todo) {
      const c = commitOf(repo, id);
      const plan = mergeTrees(parentTree(repo, id), treeOf(repo, cur), c.tree, 'HEAD', `${short(id)} (${subjectOf(c.msg)})`);
      if (plan.conflicts.length) {
        repo.reflog.pop(); repo.reflog.splice(repo.reflog.findIndex((e) => e.msg.startsWith(prefix + ' (start)')), Infinity);
        return { out: plan.messages.join(''), err: `error: could not apply ${short(id)}... ${subjectOf(c.msg)}\nThe practice terminal stops here and leaves your branch unchanged: resolving conflicts during a rebase is not simulated. Try it in a real terminal, or merge instead.\n`, code: 1 };
      }
      if (treeId(plan.tree) === treeId(treeOf(repo, cur))) { warn += `dropping ${id} ${subjectOf(c.msg)} -- patch contents already upstream\n`; continue; }
      cur = makeCommit(sh, repo, plan.tree, [cur], c.msg, c.author);
      repo.reflog.push({ id: cur, msg: `${prefix} (pick): ${subjectOf(c.msg)}` });
    }
    checkoutTree(sh, root, repo, from, treeOf(repo, cur));
    if (branch) { repo.refs[branch] = cur; repo.reflog.push({ id: cur, msg: `${prefix} (finish): returning to refs/heads/${branch}` }); }
    else repo.detached = cur;
    return { err: warn + (quiet ? '' : `Successfully rebased and updated ${branch ? 'refs/heads/' + branch : 'detached HEAD'}.\n`) };
  }
  GIT.rebase = (ctx) => {
    const { repo, opts } = ctx;
    if (opts.includes('-i') || opts.includes('--interactive')) return { err: 'git: interactive rebase needs an editor, which the practice terminal does not have; try it in a real terminal\n', code: 1 };
    if (opts.includes('--abort') || opts.includes('--continue') || opts.includes('--skip')) return { err: 'fatal: No rebase in progress?\n', code: 128 };
    const ontoArg = ctx.valueOf(null, '--onto');
    const pos = opts.filter((a, k) => !a.startsWith('-') && opts[k - 1] !== '--onto');
    if (pos[1]) { const r = GIT.switch({ ...ctx, quiet: true, opts: [pos[1]] }); if (r.code) return r; }
    let upArg = pos[0];
    if (!upArg) {
      const up = repo.detached == null && repo.upstream[repo.head];
      if (!up) return { err: 'There is no tracking information for the current branch.\nPlease specify which branch you want to rebase against.\n', code: 1 };
      upArg = `${up.remote}/${up.merge}`;
    }
    return doRebase(ctx, upArg, ontoArg, null);
  };

  GIT.reflog = ({ repo, opts }) => {
    const pos = opts.filter((a) => !a.startsWith('-') && a !== 'show');
    if (pos.length && pos[0] !== 'HEAD') return { err: 'git: the practice terminal keeps the reflog of HEAD only\n', code: 1 };
    let max = Infinity;
    for (let k = 0; k < opts.length; k++) { if (opts[k] === '-n') max = +opts[++k]; else if (/^-\d+$/.test(opts[k])) max = +opts[k].slice(1); else if (/^-n\d+$/.test(opts[k])) max = +opts[k].slice(2); }
    const list = repo.reflog.slice().reverse().slice(0, max);
    return { out: list.map((e, k) => `${short(e.id)} HEAD@{${k}}: ${e.msg}\n`).join('') };
  };

  GIT.stash = (ctx) => {
    const { sh, root, repo, quiet } = ctx;
    let opts = ctx.opts.slice();
    const sub = ['push', 'save', 'list', 'pop', 'apply', 'drop', 'clear', 'show'].includes(opts[0]) ? opts.shift() : 'push';
    const pickN = () => { const a = opts.find((x) => !x.startsWith('-')); if (a == null) return { n: 0, name: 'refs/stash@{0}' }; const m = /^(?:stash@\{(\d+)\}|(\d+))$/.exec(a); return m ? { n: +(m[1] ?? m[2]), name: m[1] != null ? a : `refs/stash@{${m[2]}}` } : { n: -1, name: a }; };
    if (sub === 'list') return { out: repo.stash.map((s, k) => `stash@{${k}}: ${s.title}\n`).join('') };
    if (sub === 'clear') { repo.stash = []; return {}; }
    if (sub === 'push' || sub === 'save') {
      const head = headId(repo);
      if (head == null) return { err: 'You do not have the initial commit yet\n', code: 1 };
      let message = null; const untracked = opts.includes('-u') || opts.includes('--include-untracked');
      for (let k = 0; k < opts.length; k++) if (opts[k] === '-m' || opts[k] === '--message') message = opts[++k];
      if (sub === 'save') message = opts.filter((x) => !x.startsWith('-')).join(' ') || null;
      const H = headTree(repo), wt = workTree(sh, root);
      const unt = untracked ? untrackedFiles(sh, root, repo, wt) : [];
      const dirty = dirtyPaths(sh, root, repo);
      if (!dirty.size && !unt.length) return { out: quiet ? '' : 'No local changes to save\n' };
      const b = headName(repo) || '(no branch)', c = commitOf(repo, head);
      const ref = `${short(head)} ${subjectOf(c.msg)}`;
      const iId = makeCommit(sh, repo, repo.index, [head], `index on ${b}: ${ref}\n`);
      const parents = [head, iId];
      if (unt.length) parents.push(makeCommit(sh, repo, new Map(unt.map((p) => [p, wt.get(p)])), [], `untracked files on ${b}: ${ref}\n`));
      const wTree = new Map(repo.index);
      for (const p of new Set([...H.keys(), ...repo.index.keys()])) { if (wt.has(p)) { if (repo.index.has(p) || H.has(p)) wTree.set(p, wt.get(p)); } else wTree.delete(p); }
      const title = message != null ? `On ${b}: ${message}` : `WIP on ${b}: ${ref}`;
      const wId = makeCommit(sh, repo, wTree, parents, title);
      repo.stash.unshift({ w: wId, title });
      repo.reflog.push({ id: head, msg: 'reset: moving to HEAD' });
      // Back to a clean HEAD (and no untracked files with -u).
      for (const p of new Set([...repo.index.keys(), ...H.keys()])) { if (!H.has(p) && wt.has(p)) removeFile(sh, root, root + '/' + p); }
      for (const [p, d] of H) if (wt.get(p) !== d) writeFile(sh, root + '/' + p, d);
      repo.index = new Map(H);
      for (const p of unt) removeFile(sh, root, root + '/' + p);
      return { out: quiet ? '' : `Saved working directory and index state ${title}\n` };
    }
    const { n, name } = pickN();
    if (!repo.stash.length) return { err: sub === 'show' ? 'No stash entries found.\n' : 'No stash entries found.\n', code: 1 };
    if (n < 0 || !repo.stash[n]) return { err: `error: ${name} is not a valid reference\n`, code: 1 };
    const entry = repo.stash[n], W = commitOf(repo, entry.w), baseTree = treeOf(repo, W.parents[0]);
    if (sub === 'show') {
      const ch = treeDiff(baseTree, W.tree, true);
      return { out: opts.includes('-p') || opts.includes('--patch') ? patch(ch) : diffstat(ch) };
    }
    if (sub === 'drop') { repo.stash.splice(n, 1); return { out: quiet ? '' : `Dropped ${name} (${entry.w})\n` }; }
    // apply / pop
    const H = headTree(repo), curIdx = new Map(repo.index), wt = workTree(sh, root);
    const plan = mergeTrees(baseTree, curIdx, W.tree, 'Updated upstream', 'Stashed changes');
    const touched = new Set(treeDiff(curIdx, plan.tree, false).map((x) => x.path).concat(plan.conflicts.map((x) => x.path)));
    const dirtyWt = [...repo.index.keys()].filter((p) => touched.has(p) && wt.has(p) && wt.get(p) !== repo.index.get(p)).sort(cmpC);
    if (dirtyWt.length) return { err: `error: Your local changes to the following files would be overwritten by merge:\n${dirtyWt.map((p) => '\t' + p + '\n').join('')}Please commit your changes or stash them before you merge.\nAborting\n`, out: longStatus(sh, root, repo) + (sub === 'pop' ? 'The stash entry is kept in case you need it again.\n' : ''), code: 1 };
    if (plan.conflicts.length) return { out: plan.messages.join(''), err: 'The practice terminal stops here and leaves your files and the stash unchanged: resolving conflicts while applying a stash is not simulated.\n', code: 1 };
    const U = W.parents[2] != null ? treeOf(repo, W.parents[2]) : new Map();
    const clash = [...U.keys()].filter((p) => wt.has(p));
    if (clash.length) return { err: clash.map((p) => `${p} already exists, no checkout\n`).join('') + 'error: could not restore untracked files from stash\n', code: 1 };
    for (const p of touched) { if (plan.tree.has(p)) writeFile(sh, root + '/' + p, plan.tree.get(p)); else if (sh.fs.has(root + '/' + p)) removeFile(sh, root, root + '/' + p); }
    // Without --index, only files the stash added stay staged.
    const added = [...plan.tree.keys()].filter((p) => !curIdx.has(p) && commitOf(repo, W.parents[1]).tree.has(p) && !baseTree.has(p));
    repo.index = new Map(curIdx);
    for (const p of added) repo.index.set(p, plan.tree.get(p));
    for (const [p, d] of U) writeFile(sh, root + '/' + p, d);
    void H;
    let out = quiet ? '' : plan.messages.join('') + longStatus(sh, root, repo);
    if (sub === 'pop') { repo.stash.splice(n, 1); if (!quiet) out += `Dropped ${name} (${entry.w})\n`; }
    return { out };
  };

  GIT.tag = (ctx) => {
    const { sh, repo, opts } = ctx;
    let msg = null, annotate = false, del = false, list = false, nLines = 0;
    const pos = [];
    for (let k = 0; k < opts.length; k++) {
      const o = opts[k];
      if (o === '-m') { msg = opts[++k]; annotate = true; }
      else if (o === '-a' || o === '--annotate') annotate = true;
      else if (o === '-d' || o === '--delete') del = true;
      else if (o === '-l' || o === '--list') list = true;
      else if (/^-n\d*$/.test(o)) { nLines = o.length > 2 ? +o.slice(2) : 1; list = true; }
      else if (o === '-f') { /* force */ }
      else if (o.startsWith('-')) return { err: `error: unknown switch \`${o.replace(/^-+/, '')}'\n`, code: 129 };
      else pos.push(o);
    }
    if (del) {
      let out = '', err = '', code = 0;
      for (const t of pos) { const v = repo.tags[t]; if (!v) { err += `error: tag '${t}' not found.\n`; code = 1; continue; } out += `Deleted tag '${t}' (was ${short(v.id || v.commit)})\n`; delete repo.tags[t]; }
      return { out, err, code };
    }
    if (list || !pos.length) {
      const pats = pos.map((p) => globToRe(p));
      const names = Object.keys(repo.tags).sort(cmpC).filter((t) => !pats.length || pats.some((re) => re.test(t)));
      return { out: names.map((t) => {
        if (!nLines) return t + '\n';
        const v = repo.tags[t], text = v.id ? v.msg : commitOf(repo, v.commit).msg;
        const lines = text.replace(/\n$/, '').split('\n').slice(0, nLines);
        return `${t.padEnd(15)} ${lines.join('\n    ')}\n`;
      }).join('') };
    }
    const name = pos[0];
    if (!/^[\w.\/-]+$/.test(name) || name.includes('..')) return { err: `fatal: '${name}' is not a valid tag name.\n`, code: 128 };
    if (repo.tags[name] && !opts.includes('-f')) return { err: `fatal: tag '${name}' already exists\n`, code: 128 };
    const target = resolveRev(repo, pos[1] || 'HEAD');
    if (target == null) return { err: `fatal: Failed to resolve '${pos[1] || 'HEAD'}' as a valid ref.\n`, code: 128 };
    if (annotate && msg == null) return { err: 'error: the practice terminal cannot open an editor; write the tag message with -m "message"\n', code: 1 };
    repo.tags[name] = annotate ? makeTag(sh, repo, name, target, cleanMessage(msg)) : { commit: target, id: null };
    return {};
  };
  GIT.describe = ({ repo, opts }) => {
    const tagsToo = opts.includes('--tags');
    const pos = opts.filter((a) => !a.startsWith('-'));
    const id = resolveRev(repo, pos[0] || 'HEAD');
    if (id == null) return { err: `fatal: Not a valid object name ${pos[0] || 'HEAD'}\n`, code: 128 };
    const all = Object.entries(repo.tags), usable = all.filter(([, v]) => tagsToo || v.id);
    if (!all.length) return { err: 'fatal: No names found, cannot describe anything.\n', code: 128 };
    const reach = ancestors(repo, id);
    let best = null;
    for (const [t, v] of usable) {
      if (!reach.has(v.commit)) continue;
      const depth = walk(repo, [id], [v.commit]).length;
      if (!best || depth < best.depth || (depth === best.depth && !!v.id && !best.annotated)) best = { t, depth, annotated: !!v.id };
    }
    if (!best) return { err: usable.length || !all.length ? `fatal: No tags can describe '${id}'.\nTry --always, or create some tags.\n` : `fatal: No annotated tags can describe '${id}'.\nHowever, there were unannotated tags: try --tags.\n`, code: 128 };
    return { out: best.depth ? `${best.t}-${best.depth}-g${short(id)}\n` : best.t + '\n' };
  };

  // Remotes are other repositories in the practice terminal, named by their folder.
  function remoteRepo(ctx, name) {
    const url = ctx.repo.remotes[name];
    if (url == null) return { error: { err: `fatal: '${name}' does not appear to be a git repository\nfatal: Could not read from remote repository.\n\nPlease make sure you have the correct access rights\nand the repository exists.\n`, code: 128 } };
    const abs = url.startsWith('/') ? url : norm({ cwd: ctx.root }, url);
    const r = ctx.sh.repos[abs];
    if (!r) return { error: { err: `fatal: '${url}' does not appear to be a git repository\nfatal: Could not read from remote repository.\n\nPlease make sure you have the correct access rights\nand the repository exists.\n`, code: 128 } };
    return { url, remote: r, abs };
  }
  GIT.remote = (ctx) => {
    const { repo, opts } = ctx;
    const pos = opts.filter((a) => !a.startsWith('-'));
    const sub = pos[0];
    if (!sub) {
      const names = Object.keys(repo.remotes).sort(cmpC);
      if (opts.includes('-v') || opts.includes('--verbose')) return { out: names.map((n) => `${n}\t${repo.remotes[n]} (fetch)\n${n}\t${repo.remotes[n]} (push)\n`).join('') };
      return { out: joinLines(names) };
    }
    if (sub === 'add') {
      const [, n, url] = pos;
      if (!n || !url) return { err: 'usage: git remote add [<options>] <name> <url>\n', code: 129 };
      if (repo.remotes[n] != null) return { err: `error: remote ${n} already exists.\n`, code: 3 };
      repo.remotes[n] = url; return {};
    }
    if (sub === 'remove' || sub === 'rm') {
      const n = pos[1];
      if (repo.remotes[n] == null) return { err: `error: No such remote: '${n}'\n`, code: 2 };
      delete repo.remotes[n]; delete repo.remoteHead[n];
      for (const k of Object.keys(repo.remoteRefs)) if (k.startsWith(n + '/')) delete repo.remoteRefs[k];
      for (const b of Object.keys(repo.upstream)) if (repo.upstream[b].remote === n) delete repo.upstream[b];
      return {};
    }
    if (sub === 'rename') {
      const [, a, b] = pos;
      if (repo.remotes[a] == null) return { err: `error: No such remote: '${a}'\n`, code: 2 };
      if (repo.remotes[b] != null) return { err: `error: remote ${b} already exists.\n`, code: 3 };
      repo.remotes[b] = repo.remotes[a]; delete repo.remotes[a];
      if (repo.remoteHead[a]) { repo.remoteHead[b] = repo.remoteHead[a]; delete repo.remoteHead[a]; }
      for (const k of Object.keys(repo.remoteRefs)) if (k.startsWith(a + '/')) { repo.remoteRefs[b + k.slice(a.length)] = repo.remoteRefs[k]; delete repo.remoteRefs[k]; }
      for (const br of Object.keys(repo.upstream)) if (repo.upstream[br].remote === a) repo.upstream[br].remote = b;
      return {};
    }
    if (sub === 'get-url') { const n = pos[1]; if (repo.remotes[n] == null) return { err: `error: No such remote '${n}'\n`, code: 2 }; return { out: repo.remotes[n] + '\n' }; }
    if (sub === 'set-url') { const [, n, url] = pos; if (repo.remotes[n] == null) return { err: `error: No such remote '${n}'\n`, code: 2 }; repo.remotes[n] = url; return {}; }
    return { err: `git: 'git remote ${sub}' is not supported in the practice terminal\n`, code: 1 };
  };
  function fetchFrom(ctx, name, prune) {
    const { repo } = ctx;
    const rr = remoteRepo(ctx, name);
    if (rr.error) return rr;
    const { remote, url } = rr;
    remote.objects.forEach((v, k) => repo.objects.set(k, v));
    const lines = [];
    const names = Object.keys(remote.refs).filter((b) => remote.refs[b] != null).sort(cmpC);
    const w = Math.max(10, ...names.map((b) => b.length));
    for (const b of names) {
      const id = remote.refs[b], key = `${name}/${b}`, old = repo.remoteRefs[key];
      if (old === id) continue;
      if (old == null) lines.push(` * ${'[new branch]'.padEnd(17)} ${b.padEnd(w)} -> ${key}\n`);
      else if (isAncestor(repo, old, id)) lines.push(`   ${(short(old) + '..' + short(id)).padEnd(17)} ${b.padEnd(w)} -> ${key}\n`);
      else lines.push(` + ${(short(old) + '...' + short(id)).padEnd(17)} ${b.padEnd(w)} -> ${key}  (forced update)\n`);
      repo.remoteRefs[key] = id;
    }
    if (remote.refs[remote.head] != null && !repo.remoteHead[name] && name === 'origin') repo.remoteHead[name] = remote.head;
    for (const [t, v] of Object.entries(remote.tags)) {
      if (repo.tags[t]) continue;
      if (repo.objects.has(v.commit) && Object.values(repo.remoteRefs).some((x) => ancestors(repo, x).has(v.commit))) { repo.tags[t] = v; lines.push(` * ${'[new tag]'.padEnd(17)} ${t.padEnd(w)} -> ${t}\n`); }
    }
    if (prune) for (const k of Object.keys(repo.remoteRefs).filter((k) => k.startsWith(name + '/') && remote.refs[k.slice(name.length + 1)] == null)) { lines.push(` - ${'[deleted]'.padEnd(17)} ${'(none)'.padEnd(w)} -> ${k}\n`); delete repo.remoteRefs[k]; }
    const up = repo.detached == null && repo.upstream[repo.head];
    repo.fetchHead = up && up.remote === name ? remote.refs[up.merge] ?? null : null;
    return { err: lines.length ? `From ${url.replace(/\/$/, '').replace(/\.git$/, '')}\n${lines.join('')}` : '' };
  }
  GIT.fetch = (ctx) => {
    const { repo, opts, quiet } = ctx;
    const prune = opts.includes('--prune') || opts.includes('-p');
    const pos = opts.filter((a) => !a.startsWith('-'));
    const names = opts.includes('--all') ? Object.keys(repo.remotes).sort(cmpC) : [pos[0] || (repo.detached == null && repo.upstream[repo.head] ? repo.upstream[repo.head].remote : 'origin')];
    if (!names.length) return {};
    if (repo.remotes[names[0]] == null && !Object.keys(repo.remotes).length) return { err: 'fatal: No remote repository specified.  Please, specify either a URL or a\nremote name from which new revisions should be fetched.\n', code: 128 };
    let err = '';
    for (const n of names) { const r = fetchFrom(ctx, n, prune); if (r.error) return r.error; err += r.err; }
    return { err: quiet ? '' : err };
  };
  GIT.pull = (ctx) => {
    const { sh, repo, opts, quiet } = ctx;
    const pos = opts.filter((a) => !a.startsWith('-'));
    if (repo.detached != null) return { err: 'You are not currently on a branch.\nPlease specify which branch you want to merge with.\nSee git-pull(1) for details.\n\n    git pull <remote> <branch>\n\n', code: 1 };
    let remoteName, branch;
    if (pos.length) { remoteName = pos[0]; branch = pos[1] || (repo.upstream[repo.head] && repo.upstream[repo.head].remote === remoteName ? repo.upstream[repo.head].merge : null); }
    else { const up = repo.upstream[repo.head]; if (!up) return { err: `There is no tracking information for the current branch.\nPlease specify which branch you want to merge with.\nSee git-pull(1) for details.\n\n    git pull <remote> <branch>\n\nIf you wish to set tracking information for this branch you can do so with:\n\n    git branch --set-upstream-to=origin/<branch> ${repo.head}\n\n`, code: 1 }; remoteName = up.remote; branch = up.merge; }
    const f = fetchFrom(ctx, remoteName, false);
    if (f.error) return f.error;
    const fetchErr = quiet ? '' : f.err;
    if (!branch) return { err: fetchErr + 'You asked to pull from the remote \'' + remoteName + '\', but did not specify\na branch. Because this is not the default configured remote\nfor your current branch, you must specify a branch on the command line.\n', code: 1 };
    const theirs = repo.remoteRefs[`${remoteName}/${branch}`];
    if (theirs == null) return { err: fetchErr + `fatal: couldn't find remote ref ${branch}\n`, code: 1 };
    const cfg = { ...(sh.gitConfig || {}), ...repo.config };
    const rebase = opts.includes('--rebase') || opts.includes('-r') ? true : opts.includes('--no-rebase') ? false : cfg['pull.rebase'] === 'true' ? true : cfg['pull.rebase'] === 'false' ? false : null;
    const ffOnly = opts.includes('--ff-only') || (cfg['pull.ff'] === 'only' && rebase == null && !opts.includes('--ff') && !opts.includes('--no-ff'));
    const cur = headId(repo);
    if (rebase) {
      if (isAncestor(repo, theirs, cur)) return { err: fetchErr, out: '' };
      const who = ['pull', ...ctx.raw].join(' ');
      const r = doRebase({ ...ctx, quiet: true }, `${remoteName}/${branch}`, null, who);
      if (!r.code) { const e = repo.reflog.find((x) => x.msg === `${who} (start): checkout ${remoteName}/${branch}`); if (e) e.msg = `${who} (start): checkout ${theirs}`; }
      return { ...r, err: fetchErr + (r.err && r.code ? r.err : quiet ? '' : `Successfully rebased and updated refs/heads/${repo.head}.\n`) };
    }
    const divergent = cur != null && !isAncestor(repo, cur, theirs) && !isAncestor(repo, theirs, cur);
    const hint = 'hint: You have divergent branches and need to specify how to reconcile them.\nhint: You can do so by running one of the following commands sometime before\nhint: your next pull:\nhint: \nhint:   git config pull.rebase false  # merge\nhint:   git config pull.rebase true   # rebase\nhint:   git config pull.ff only       # fast-forward only\nhint: \nhint: You can replace "git config" with "git config --global" to set a default\nhint: preference for all repositories. You can also pass --rebase, --no-rebase,\nhint: or --ff-only on the command line to override the configured default per\nhint: invocation.\n';
    if (divergent && ffOnly) return { err: fetchErr + "hint: Diverging branches can't be fast-forwarded, you need to either:\nhint: \nhint: \tgit merge --no-ff\nhint: \nhint: or:\nhint: \nhint: \tgit rebase\nhint: \nhint: Disable this message with \"git config advice.diverging false\"\nfatal: Not possible to fast-forward, aborting.\n", code: 128 };
    if (divergent && rebase == null) return { err: fetchErr + hint + 'fatal: Need to specify how to reconcile divergent branches.\n', code: 128 };
    const url = repo.remotes[remoteName];
    const r = doMerge(ctx, theirs, `branch '${branch}' of ${url.replace(/\/$/, '').replace(/\.git$/, '')}`, { arg: `${remoteName}/${branch}`, theirsLabel: theirs, reflogWho: ['pull', ...ctx.raw].join(' '), noInto: false, ffOnly });
    return { ...r, err: fetchErr + (r.err || '') };
  };
  GIT.push = (ctx) => {
    const { repo, opts, quiet } = ctx;
    const setUp = opts.includes('-u') || opts.includes('--set-upstream'), force = opts.includes('-f') || opts.includes('--force');
    const lease = opts.some((o) => o.startsWith('--force-with-lease')), del = opts.includes('--delete') || opts.includes('-d'), tagsAll = opts.includes('--tags');
    const pos = opts.filter((a) => !a.startsWith('-'));
    let remoteName = pos[0], specs = pos.slice(1);
    const cur = headName(repo);
    if (!remoteName) {
      if (cur == null) return { err: 'fatal: You are not currently on a branch.\nTo push the history leading to the current (detached HEAD)\nstate now, use\n\n    git push origin HEAD:<name-of-remote-branch>\n\n', code: 128 };
      const up = repo.upstream[cur];
      if (!up) {
        if (!Object.keys(repo.remotes).length) return { err: 'fatal: No configured push destination.\nEither specify the URL from the command-line or configure a remote repository using\n\n    git remote add <name> <url>\n\nand then push using the remote name\n\n    git push <name>\n\n', code: 128 };
        return { err: `fatal: The current branch ${cur} has no upstream branch.\nTo push the current branch and set the remote as upstream, use\n\n    git push --set-upstream origin ${cur}\n\nTo have this happen automatically for branches without a tracking\nupstream, see 'push.autoSetupRemote' in 'git help config'.\n\n`, code: 128 };
      }
      remoteName = up.remote;
      if (up.merge !== cur) return { err: `fatal: The upstream branch of your current branch does not match\nthe name of your current branch.  To push to the upstream branch\non the remote, use\n\n    git push ${up.remote} HEAD:${up.merge}\n\nTo push to the branch of the same name on the remote, use\n\n    git push ${up.remote} HEAD\n\nTo choose either option permanently, see push.default in 'git help config'.\n\nTo avoid automatically configuring an upstream branch when its name\nwon't match the local branch, see option 'track' in 'git help config'.\n`, code: 128 };
    }
    const rr = remoteRepo(ctx, remoteName);
    if (rr.error) return rr.error;
    const { remote, url, abs } = rr;
    if (!specs.length && !tagsAll) {
      if (cur == null) return { err: 'fatal: You are not currently on a branch.\n', code: 128 };
      const up = repo.upstream[cur];
      specs = [up && up.remote === remoteName ? `${cur}:${up.merge}` : cur];
    }
    const lines = [], errs = []; let out = '', rejected = false, fetchFirst = false, nonFf = false;
    const checkedOut = (b) => ctx.sh.repos[abs] && remote.detached == null && remote.head === b && Object.keys(ctx.sh.repos).includes(abs);
    for (const spec of specs) {
      let [src, dst] = spec.includes(':') ? spec.split(':') : [spec, spec];
      if (src === 'HEAD') { src = cur; if (!spec.includes(':')) dst = cur; }
      if (del || src === '') {
        const b = dst.replace(/^refs\/heads\//, '');
        if (remote.refs[b] == null) { errs.push(`error: unable to delete '${b}': remote ref does not exist\n`); rejected = true; continue; }
        if (checkedOut(b)) { lines.push(` ! [remote rejected] ${b} (deletion of the current branch prohibited)\n`); rejected = true; continue; }
        delete remote.refs[b]; delete repo.remoteRefs[`${remoteName}/${b}`];
        lines.push(` - ${'[deleted]'.padEnd(17)} ${b}\n`);
        continue;
      }
      if (repo.tags[src] && repo.refs[src] == null) {
        if (remote.tags[src]) continue;
        repo.objects.forEach((v, k) => remote.objects.set(k, v));
        remote.tags[src] = repo.tags[src];
        lines.push(` * ${'[new tag]'.padEnd(17)} ${src} -> ${src}\n`);
        continue;
      }
      const id = resolveRev(repo, src);
      if (id == null || repo.refs[src] === undefined && !/^[0-9a-f]{4,40}$/.test(src) && src !== 'HEAD') { errs.push(`error: src refspec ${src} does not match any\n`); rejected = true; continue; }
      const b = dst.replace(/^refs\/heads\//, ''), old = remote.refs[b];
      if (old === id) { if (setUp) { repo.upstream[src] = { remote: remoteName, merge: b }; if (!quiet) out += `branch '${src}' set up to track '${remoteName}/${b}'.\n`; } continue; }
      if (old != null && !isAncestor(repo, old, id) && !force && !lease) {
        const known = repo.objects.has(old);
        lines.push(` ! [rejected]        ${src} -> ${b} (${known ? 'non-fast-forward' : 'fetch first'})\n`);
        rejected = true; if (known) nonFf = true; else fetchFirst = true; continue;
      }
      if (old != null && lease && !force && repo.remoteRefs[`${remoteName}/${b}`] !== old) { lines.push(` ! [rejected]        ${src} -> ${b} (stale info)\n`); rejected = true; continue; }
      if (checkedOut(b)) {
        errs.push('remote: error: refusing to update checked out branch: refs/heads/' + b + '        \nremote: error: By default, updating the current branch in a non-bare repository        \nremote: is denied, because it will make the index and work tree inconsistent        \nremote: with what you pushed, and will require \'git reset --hard\' to match        \nremote: the work tree to HEAD.        \nremote: \nremote: You can set the \'receive.denyCurrentBranch\' configuration variable        \nremote: to \'ignore\' or \'warn\' in the remote repository to allow pushing into        \nremote: its current branch; however, this is not recommended unless you        \nremote: arranged to update its work tree to match what you pushed in some        \nremote: other way.        \nremote: \nremote: To squelch this message and still keep the default behaviour, set        \nremote: \'receive.denyCurrentBranch\' configuration variable to \'refuse\'.        \n');
        lines.push(` ! [remote rejected] ${src} -> ${b} (branch is currently checked out)\n`); rejected = true; continue;
      }
      repo.objects.forEach((v, k) => remote.objects.set(k, v));
      remote.refs[b] = id;
      repo.remoteRefs[`${remoteName}/${b}`] = id;
      if (old == null) lines.push(` * ${'[new branch]'.padEnd(17)} ${src} -> ${b}\n`);
      else if (isAncestor(repo, old, id)) lines.push(`   ${short(old)}..${short(id)}  ${src} -> ${b}\n`);
      else lines.push(` + ${short(old)}...${short(id)} ${src} -> ${b} (forced update)\n`);
      if (setUp && repo.refs[src] != null) { repo.upstream[src] = { remote: remoteName, merge: b }; if (!quiet) out += `branch '${src}' set up to track '${remoteName}/${b}'.\n`; }
    }
    if (tagsAll) for (const [t, v] of Object.entries(repo.tags).sort()) { if (remote.tags[t]) continue; repo.objects.forEach((o, k) => remote.objects.set(k, o)); remote.tags[t] = v; lines.push(` * ${'[new tag]'.padEnd(17)} ${t} -> ${t}\n`); }
    let err = errs.filter((e) => e.startsWith('remote:')).join('');
    if (lines.length) err += `To ${url}\n` + lines.join('');
    err += errs.filter((e) => !e.startsWith('remote:')).join('');
    if (rejected && lines.length) err += `error: failed to push some refs to '${url}'\n`;
    if (fetchFirst) err += "hint: Updates were rejected because the remote contains work that you do not\nhint: have locally. This is usually caused by another repository pushing to\nhint: the same ref. If you want to integrate the remote changes, use\nhint: 'git pull' before pushing again.\nhint: See the 'Note about fast-forwards' in 'git push --help' for details.\n";
    if (nonFf) err += "hint: Updates were rejected because the tip of your current branch is behind\nhint: its remote counterpart. If you want to integrate the remote changes,\nhint: use 'git pull' before pushing again.\nhint: See the 'Note about fast-forwards' in 'git push --help' for details.\n";
    if (!lines.length && !errs.length) err = 'Everything up-to-date\n';
    if (quiet && !rejected) err = '';
    return { out, err, code: rejected ? 1 : 0 };
  };

  GIT.clean = ({ sh, root, repo, opts, quiet }) => {
    const flags = opts.filter((o) => o.startsWith('-')).join('');
    const dry = /n/.test(flags.replace(/--/g, '')) || opts.includes('--dry-run'), force = /f/.test(flags) || opts.includes('--force'), dirs = /d/.test(flags.replace(/--dry-run/, '')), x = /x/.test(flags);
    if (!dry && !force) return { err: 'fatal: clean.requireForce defaults to true and neither -i, -n, nor -f given; refusing to clean\n', code: 128 };
    const wt = workTree(sh, root), known = [...trackedOrHead(repo)];
    const files = [...wt.keys()].filter((p) => !repo.index.has(p) && !repo.unmerged.has(p) && (x || !ignored(sh, root, p, false))).sort(cmpC);
    const items = new Set();
    for (const p of files) {
      const parts = p.split('/'); let item = p;
      for (let i = 1; i < parts.length; i++) { const d = parts.slice(0, i).join('/') + '/'; if (!known.some((k) => k.startsWith(d))) { item = d; break; } }
      if (item.endsWith('/') && !dirs) continue;
      items.add(item);
    }
    if (dirs) {
      // Untracked folders with no files at all are removed too.
      for (const [k, v] of sh.fs) {
        if (!v.dir || !k.startsWith(root + '/')) continue;
        const rel = relOf(root, k);
        if (rel === '.git' || rel.startsWith('.git/') || Object.keys(sh.repos).includes(k)) continue;
        if ([...sh.fs.keys()].some((f) => f.startsWith(k + '/') && !sh.fs.get(f).dir)) continue;
        if (known.some((t) => t.startsWith(rel + '/'))) continue;
        const parts = rel.split('/'); let top = rel;
        for (let i = 1; i < parts.length; i++) { const d = parts.slice(0, i).join('/'); if (!known.some((t) => t.startsWith(d + '/')) && ![...wt.keys()].some((f) => f.startsWith(d + '/') && ignored(sh, root, f, false) && !x)) { top = d; break; } }
        items.add(top + '/');
      }
    }
    let out = '';
    for (const it of [...items].sort(cmpC)) {
      out += `${dry ? 'Would remove' : 'Removing'} ${it}\n`;
      if (!dry) { if (it.endsWith('/')) { const d = root + '/' + it.slice(0, -1); for (const k of [...sh.fs.keys()]) if (k === d || k.startsWith(d + '/')) sh.fs.delete(k); } else removeFile(sh, root, root + '/' + it); }
    }
    return { out: quiet ? '' : out };
  };

  GIT['rev-parse'] = ({ sh, root, repo, opts }) => {
    if (opts.includes('--show-toplevel')) return { out: root + '\n' };
    if (opts.includes('--git-dir')) return { out: (sh.cwd === root ? '.git' : root + '/.git') + '\n' };
    if (opts.includes('--is-inside-work-tree')) return { out: 'true\n' };
    const abbrev = opts.includes('--abbrev-ref'), sh7 = opts.find((o) => o === '--short' || o.startsWith('--short='));
    let out = '';
    for (const r of opts.filter((a) => !a.startsWith('-'))) {
      if (abbrev) { if (r === 'HEAD') { out += (headName(repo) || 'HEAD') + '\n'; continue; } }
      const id = resolveRev(repo, r);
      if (id == null) return { out, err: `${r}\nfatal: ambiguous argument '${r}': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'\n`, code: 128 };
      out += (sh7 ? id.slice(0, sh7.includes('=') ? +sh7.split('=')[1] : 7) : id) + '\n';
    }
    return { out };
  };
  GIT['ls-files'] = ({ sh, root, repo, opts }) => {
    const cwdRel = relOf(root, sh.cwd), pre = cwdRel ? cwdRel + '/' : '';
    let list;
    if (opts.includes('-o') || opts.includes('--others')) list = untrackedFiles(sh, root, repo).concat(opts.includes('--exclude-standard') ? [] : [...workTree(sh, root).keys()].filter((p) => !repo.index.has(p) && ignored(sh, root, p, false))).sort(cmpC);
    else if (opts.includes('-u') || opts.includes('--unmerged')) list = [...repo.unmerged.keys()].sort(cmpC);
    else list = [...new Set([...repo.index.keys(), ...repo.unmerged.keys()])].sort(cmpC);
    return { out: list.filter((p) => p.startsWith(pre)).map((p) => p.slice(pre.length) + '\n').join('') };
  };
  GIT['check-ignore'] = ({ sh, root, opts, relArg }) => {
    const v = opts.includes('-v') || opts.includes('--verbose');
    let out = '';
    for (const a of opts.filter((o) => !o.startsWith('-'))) {
      const rel = relArg(a), isDir = sh.fs.has(norm(sh, a)) && sh.fs.get(norm(sh, a)).dir;
      const r = ignoreMatch(sh, root, rel, isDir);
      if (r && !r.neg) out += v ? `${r.source}:${r.line}:${r.pattern}\t${a}\n` : a + '\n';
    }
    return { out, code: out ? 0 : 1 };
  };
  for (const name of ['blame', 'bisect', 'shortlog', 'worktree', 'submodule', 'gc', 'am', 'apply', 'format-patch', 'notes', 'grep', 'archive', 'cat-file', 'hash-object']) GIT[name] = () => ({ err: `git: '${name}' is not simulated in the practice terminal; try it in a real terminal\n`, code: 1 });

  // What the grader compares: per repository, the current branch, each branch's first-parent
  // commit messages and tracked files, and `git status --short`.
  function gitState(sh) {
    return Object.keys(sh.repos).sort(cmpC).map((root) => {
      const repo = sh.repos[root], branches = {};
      for (const n of Object.keys(repo.refs).filter((n) => repo.refs[n] != null).sort(cmpC)) {
        const msgs = []; let c = repo.refs[n];
        while (c != null) { const o = commitOf(repo, c); msgs.push(subjectOf(o.msg)); c = o.parents[0] ?? null; }
        branches[n] = { commits: msgs, files: [...treeOf(repo, repo.refs[n]).keys()].sort(cmpC) };
      }
      return { repo: relOf(HOME, root) || '.', head: headName(repo) || '', branches, status: statusLines(sh, root, repo) };
    });
  }

  // Everything under the home folder, as sorted lines: "dir/", "file [mode]: content".
  function snapshot(sh) {
    return [...sh.fs.keys()].filter((k) => k.startsWith(HOME + '/') && !/(^|\/)\.git(\/|$)/.test(k.slice(HOME.length + 1))).sort(cmpC).map((k) => {
      const v = sh.fs.get(k), rel = k.slice(HOME.length + 1);
      return v.dir ? { path: rel + '/', mode: v.mode.toString(8) } : { path: rel, mode: v.mode.toString(8), data: v.data };
    });
  }
  // Runs setup + learner code; returns the transcript, final snapshot and stdout of the learner part.
  // Like the real check (two separate bash runs), only the files and repositories carry over from setup.
  function runChallengeShell(setup, code) {
    const sh = createShell();
    if (setup) { try { runSource(sh, setup, null); } catch (e) { /* a broken setup shows up as missing files */ } }
    const fresh = createShell();
    fresh.fs = sh.fs; fresh.repos = sh.repos;
    const transcript = [];
    let out = '', error = null;
    try { out = runSource(fresh, code, transcript).out; } catch (e) {
      if (e && e.flow && e.flow !== 'fatal') out = e.out || '';
      else error = (e && (e.message || e.flow)) || String(e);
    }
    return { transcript, out, files: snapshot(fresh), git: gitState(fresh), error, cwd: fresh.cwd };
  }
  // Grades a command-line challenge: the learner's commands must leave the home folder like the
  // solution does (same paths, permissions and contents) and, when ch.output is set, print the same.
  // ch.loose lists files whose contents may differ (only "exists" and "owner can run it" are compared).
  function gradeShell(ch, code) {
    const want = runChallengeShell(ch.setup || '', ch.solution), got = runChallengeShell(ch.setup || '', code);
    const loose = new Set(ch.loose || []);
    const wm = new Map(want.files.map((f) => [f.path, f])), gm = new Map(got.files.map((f) => [f.path, f]));
    const problems = [];
    for (const [p, f] of wm) {
      const g = gm.get(p);
      if (!g) { problems.push({ k: 'missing', p }); continue; }
      if (loose.has(p)) { if ((parseInt(f.mode, 8) & 0o100) !== (parseInt(g.mode, 8) & 0o100)) problems.push({ k: (parseInt(f.mode, 8) & 0o100) ? 'notExec' : 'exec', p }); continue; }
      if (f.data !== g.data) problems.push({ k: 'content', p, want: f.data, got: g.data });
      if (f.mode !== g.mode) problems.push({ k: 'mode', p, want: f.mode, got: g.mode });
    }
    for (const p of gm.keys()) if (!wm.has(p)) problems.push({ k: 'extra', p });
    const wr = new Map(want.git.map((r) => [r.repo, r])), gr = new Map(got.git.map((r) => [r.repo, r]));
    for (const [name, w] of wr) {
      const g = gr.get(name);
      if (!g) { problems.push({ k: 'noRepo', p: name }); continue; }
      if (g.head !== w.head) problems.push({ k: 'head', p: name, got: g.head, want: w.head });
      for (const b of Object.keys(w.branches)) {
        const gb = g.branches[b], wb = w.branches[b];
        if (!gb) { problems.push({ k: 'noBranch', p: b }); continue; }
        if (JSON.stringify(gb.commits) !== JSON.stringify(wb.commits)) problems.push({ k: 'commits', p: b, got: gb.commits, want: wb.commits });
        else if (JSON.stringify(gb.files) !== JSON.stringify(wb.files)) problems.push({ k: 'tracked', p: b, got: gb.files, want: wb.files });
      }
      for (const b of Object.keys(g.branches)) if (!w.branches[b]) problems.push({ k: 'extraBranch', p: b });
      if (JSON.stringify(g.status) !== JSON.stringify(w.status)) problems.push({ k: 'status', p: name, got: g.status, want: w.status });
    }
    for (const name of gr.keys()) if (!wr.has(name)) problems.push({ k: 'extraRepo', p: name });
    const outputOk = !ch.output || got.out === want.out;
    return { ok: !got.error && !problems.length && outputOk, problems, outputOk, wantOut: want.out, got, want };
  }

  const api = { createShell, runSource, snapshot, runChallengeShell, gradeShell, HOME };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MiniShell = api;
})(typeof self !== 'undefined' ? self : this);
