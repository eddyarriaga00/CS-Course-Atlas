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

  /* ---------- a small Git ---------- */
  // Enough Git for the practice terminal: init, status, add, commit, log, branch, switch/checkout,
  // merge (fast-forward or a clean three-way merge) and restore. Repositories live in sh.repos keyed
  // by their folder; the working tree is the simulated filesystem itself.
  function findRepo(sh) {
    let d = sh.cwd;
    for (;;) { if (sh.repos[d]) return { root: d, repo: sh.repos[d] }; if (d === '/') return null; d = parent(d); }
  }
  const relOf = (root, abs) => (abs === root ? '' : abs.slice(root === '/' ? 1 : root.length + 1));
  function ignored(sh, root, rel) {
    const gi = sh.fs.get(root + '/.gitignore');
    if (!gi || gi.dir) return false;
    return gi.data.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).some((pat) => {
      const p = pat.replace(/\/$/, ''), re = globToRe(p.replace(/^\//, ''));
      return rel.split('/').some((_, i, parts) => re.test(parts[i]) || re.test(parts.slice(0, i + 1).join('/')));
    });
  }
  function workTree(sh, root) {
    const files = new Map();
    for (const [k, v] of sh.fs) {
      if (v.dir || !(k.startsWith(root + '/'))) continue;
      const rel = relOf(root, k);
      if (rel === '.git' || rel.startsWith('.git/') || ignored(sh, root, rel)) continue;
      files.set(rel, v.data);
    }
    return files;
  }
  const tipTree = (repo, ref) => { const c = repo.refs[ref]; return c == null ? new Map() : repo.commits[c].tree; };
  const shortId = (n) => ((n + 1) * 2654435761 >>> 0).toString(16).padStart(8, '0').slice(0, 7);
  function statusLines(sh, root, repo) {
    const head = tipTree(repo, repo.head), wt = workTree(sh, root), idx = repo.index, out = [];
    const paths = [...new Set([...head.keys(), ...idx.keys(), ...wt.keys()])].sort(cmpC);
    const untracked = new Set();
    for (const p of paths) {
      if (!idx.has(p) && !head.has(p)) { untracked.add(p); continue; }
      const x = idx.has(p) && !head.has(p) ? 'A' : !idx.has(p) && head.has(p) ? 'D' : idx.get(p) !== head.get(p) ? 'M' : ' ';
      const y = !idx.has(p) ? ' ' : !wt.has(p) ? 'D' : wt.get(p) !== idx.get(p) ? 'M' : ' ';
      if (x !== ' ' || y !== ' ') out.push(x + y + ' ' + p);
      if (!idx.has(p) && wt.has(p)) untracked.add(p);
    }
    // Untracked files inside a folder with nothing tracked show as the folder ("?? docs/").
    const shown = new Set();
    for (const p of untracked) {
      const parts = p.split('/');
      let label = p;
      for (let i = 1; i < parts.length; i++) {
        const dir = parts.slice(0, i).join('/') + '/';
        if (![...idx.keys(), ...head.keys()].some((k) => k.startsWith(dir))) { label = dir; break; }
      }
      shown.add(label);
    }
    // Like git: changed files first (by path), then untracked ones.
    return out.sort((a, b) => cmpC(a.slice(3), b.slice(3))).concat([...shown].sort(cmpC).map((p) => '?? ' + p));
  }
  function setTree(sh, root, repo, from, to) {
    // Moves the working tree from one commit's files to another's, keeping unrelated files.
    for (const p of from.keys()) if (!to.has(p)) { sh.fs.delete(root + '/' + p); }
    for (const [p, data] of to) {
      const abs = root + '/' + p;
      let d = parent(abs); const need = [];
      while (!sh.fs.has(d)) { need.unshift(d); d = parent(d); }
      need.forEach((x) => sh.fs.set(x, { dir: true, mode: 0o755 }));
      const old = sh.fs.get(abs);
      sh.fs.set(abs, { data, mode: old && !old.dir ? old.mode : 0o644 });
    }
    repo.index = new Map(to);
  }
  function ancestors(repo, c) { const seen = new Set(), stack = c == null ? [] : [c]; while (stack.length) { const x = stack.pop(); if (seen.has(x)) continue; seen.add(x); stack.push(...repo.commits[x].parents); } return seen; }
  function gitCmd(sh, args) {
    const sub = args[0], rest = args.slice(1);
    const quiet = rest.includes('-q') || rest.includes('--quiet');
    const opts = rest.filter((a) => a !== '-q' && a !== '--quiet');
    if (!sub) return { err: 'usage: git <command> [<args>]\n', code: 1 };
    if (sub === 'init') {
      const dir = norm(sh, opts.find((a) => !a.startsWith('-')) || '.');
      if (!sh.fs.has(dir)) { const r = CMDS.mkdir(sh, ['-p', dir]); if (r.code) return r; }
      const existed = !!sh.repos[dir];
      if (!existed) { sh.repos[dir] = { index: new Map(), commits: [], refs: {}, head: 'main' }; sh.fs.set(dir + '/.git', { dir: true, mode: 0o755 }); }
      return { out: quiet ? '' : `${existed ? 'Reinitialized existing' : 'Initialized empty'} Git repository in ${dir}/.git/\n` };
    }
    const found = findRepo(sh);
    if (!found) return { err: 'fatal: not a git repository (or any of the parent directories): .git\n', code: 128 };
    const { root, repo } = found;
    const relArg = (a) => relOf(root, norm(sh, a));
    if (sub === 'status') {
      const lines = statusLines(sh, root, repo);
      if (opts.includes('-s') || opts.includes('--short')) return { out: joinLines(lines) };
      const head = repo.refs[repo.head];
      let out = `On branch ${repo.head}\n` + (head == null ? '\nNo commits yet\n' : '');
      const staged = lines.filter((l) => l[0] !== ' ' && l[0] !== '?'), changed = lines.filter((l) => l[1] !== ' ' && l[0] !== '?'), untracked = lines.filter((l) => l[0] === '?');
      const name = { A: 'new file:   ', M: 'modified:   ', D: 'deleted:    ' };
      if (staged.length) out += '\nChanges to be committed:\n' + staged.map((l) => `\t${name[l[0]]}${l.slice(3)}\n`).join('');
      if (changed.length) out += '\nChanges not staged for commit:\n' + changed.map((l) => `\t${name[l[1]]}${l.slice(3)}\n`).join('');
      if (untracked.length) out += '\nUntracked files:\n' + untracked.map((l) => `\t${l.slice(3)}\n`).join('');
      if (!lines.length) out += head == null ? '\nnothing to commit (create/copy files and use "git add" to track)\n' : 'nothing to commit, working tree clean\n';
      else if (!staged.length) out += '\nno changes added to commit\n';
      return { out };
    }
    if (sub === 'add') {
      const wt = workTree(sh, root);
      const targets = opts.filter((a) => !a.startsWith('-'));
      if (!targets.length && !opts.includes('-A') && !opts.includes('--all')) return { err: 'Nothing specified, nothing added.\n', code: 0 };
      const pats = targets.length ? targets.map(relArg) : [''];
      for (const pr of pats) {
        const inScope = (p) => pr === '' || p === pr || p.startsWith(pr + '/');
        const hits = [...wt.keys()].filter(inScope), gone = [...repo.index.keys()].filter((p) => inScope(p) && !wt.has(p));
        if (!hits.length && !gone.length) { const t = targets[pats.indexOf(pr)]; return { err: `fatal: pathspec '${t}' did not match any files\n`, code: 128 }; }
        hits.forEach((p) => repo.index.set(p, wt.get(p))); gone.forEach((p) => repo.index.delete(p));
      }
      return {};
    }
    if (sub === 'commit') {
      let msg = null;
      for (let i = 0; i < opts.length; i++) {
        if (opts[i] === '-m' || opts[i] === '--message') msg = opts[++i];
        else if (/^-a?m$/.test(opts[i]) || opts[i] === '-am') { if (opts[i].includes('a')) for (const [p, d] of workTree(sh, root)) if (repo.index.has(p)) repo.index.set(p, d); msg = opts[++i]; }
        else if (opts[i] === '-a' || opts[i] === '--all') { const wt = workTree(sh, root); for (const p of [...repo.index.keys()]) { if (wt.has(p)) repo.index.set(p, wt.get(p)); else repo.index.delete(p); } }
      }
      if (msg == null) return { err: 'error: the practice terminal cannot open an editor; use git commit -m "message"\n', code: 1 };
      const head = repo.refs[repo.head], prev = tipTree(repo, repo.head);
      const same = prev.size === repo.index.size && [...repo.index].every(([p, d]) => prev.get(p) === d);
      if (same) return { out: statusLines(sh, root, repo).length ? `On branch ${repo.head}\nnothing added to commit\n` : `On branch ${repo.head}\nnothing to commit, working tree clean\n`, code: 1 };
      const id = repo.commits.length;
      repo.commits.push({ msg, parents: head == null ? [] : [head], tree: new Map(repo.index) });
      repo.refs[repo.head] = id;
      const changed = [...new Set([...prev.keys(), ...repo.index.keys()])].filter((p) => prev.get(p) !== repo.index.get(p)).length;
      return { out: quiet ? '' : `[${repo.head}${head == null ? ' (root-commit)' : ''} ${shortId(id)}] ${msg}\n ${changed} file${changed === 1 ? '' : 's'} changed\n` };
    }
    if (sub === 'log') {
      const oneline = opts.includes('--oneline');
      const ref = opts.find((a) => !a.startsWith('-')) || repo.head;
      if (repo.refs[ref] == null) return { err: repo.refs[ref] === undefined && ref !== repo.head ? `fatal: ambiguous argument '${ref}': unknown revision\n` : `fatal: your current branch '${ref}' does not have any commits yet\n`, code: 128 };
      const tips = opts.includes('--all') ? Object.values(repo.refs).filter((c) => c != null) : [repo.refs[ref]];
      const order = [...new Set(tips.flatMap((c) => [...ancestors(repo, c)]))].sort((a, b) => b - a);
      return { out: order.map((c) => (oneline ? `${shortId(c)} ${repo.commits[c].msg}\n` : `commit ${shortId(c)}\n\n    ${repo.commits[c].msg}\n\n`)).join('').replace(/\n\n$/, '\n') };
    }
    if (sub === 'branch') {
      const names = opts.filter((a) => !a.startsWith('-'));
      if (opts.includes('-d') || opts.includes('-D')) {
        const n = names[0];
        if (repo.refs[n] === undefined) return { err: `error: branch '${n}' not found\n`, code: 1 };
        if (n === repo.head) return { err: `error: cannot delete branch '${n}' used by worktree at '${root}'\n`, code: 1 };
        const was = repo.refs[n]; delete repo.refs[n]; return { out: quiet ? '' : `Deleted branch ${n} (was ${shortId(was)}).\n` };
      }
      if (!names.length) return { out: joinLines(Object.keys(repo.refs).filter((n) => repo.refs[n] != null).sort(cmpC).map((n) => (n === repo.head ? '* ' : '  ') + n)) };
      if (repo.refs[repo.head] == null) return { err: `fatal: not a valid object name: '${repo.head}'\n`, code: 128 };
      if (repo.refs[names[0]] != null) return { err: `fatal: a branch named '${names[0]}' already exists\n`, code: 128 };
      repo.refs[names[0]] = repo.refs[repo.head]; return {};
    }
    if (sub === 'switch' || sub === 'checkout') {
      const create = opts.includes('-c') || opts.includes('-b') || opts.includes('--create');
      const name = opts.filter((a) => !a.startsWith('-'))[0];
      if (!name) return { err: `fatal: missing branch name\n`, code: 128 };
      if (sub === 'checkout' && !create && repo.refs[name] === undefined && workTree(sh, root).has(relArg(name))) {
        // git checkout <file>: same as restore.
        return gitCmd(sh, ['restore', ...opts]);
      }
      if (create) { if (repo.refs[name] != null) return { err: `fatal: a branch named '${name}' already exists\n`, code: 128 }; repo.refs[name] = repo.refs[repo.head] ?? null; repo.head = name; return { err: quiet ? '' : `Switched to a new branch '${name}'\n` }; }
      if (repo.refs[name] == null) return { err: sub === 'switch' ? `fatal: invalid reference: ${name}\n` : `error: pathspec '${name}' did not match any file(s) known to git\n`, code: 1 };
      if (name === repo.head) return { err: quiet ? '' : `Already on '${name}'\n` };
      const from = tipTree(repo, repo.head), to = tipTree(repo, name), wt = workTree(sh, root);
      const dirty = statusLines(sh, root, repo).filter((l) => !l.startsWith('??')).map((l) => l.slice(3));
      if (dirty.some((p) => from.get(p) !== to.get(p))) return { err: `error: Your local changes to the following files would be overwritten by checkout:\n${dirty.map((p) => '\t' + p + '\n').join('')}Please commit your changes or stash them before you switch branches.\nAborting\n`, code: 1 };
      const keep = new Map(dirty.map((p) => [p, wt.get(p)]));
      setTree(sh, root, repo, from, to);
      for (const [p, d] of keep) if (d != null) sh.fs.set(root + '/' + p, { data: d, mode: 0o644 });
      repo.head = name;
      return { err: quiet ? '' : `Switched to branch '${name}'\n` };
    }
    if (sub === 'merge') {
      const name = opts.filter((a) => !a.startsWith('-'))[0];
      const mi = opts.indexOf('-m');
      if (!name || repo.refs[name] == null) return { err: `merge: ${name || ''} - not something we can merge\n`, code: 1 };
      const cur = repo.refs[repo.head], other = repo.refs[name];
      if (statusLines(sh, root, repo).some((l) => !l.startsWith('??'))) return { err: 'error: Your local changes would be overwritten by merge. Commit them first.\n', code: 1 };
      if (ancestors(repo, cur).has(other)) return { out: quiet ? '' : 'Already up to date.\n' };
      if (cur == null || ancestors(repo, other).has(cur)) {
        setTree(sh, root, repo, tipTree(repo, repo.head), repo.commits[other].tree); repo.refs[repo.head] = other;
        return { out: quiet ? '' : `Updating ${shortId(cur ?? 0)}..${shortId(other)}\nFast-forward\n` };
      }
      const ca = ancestors(repo, cur), cb = ancestors(repo, other);
      const base = Math.max(...[...ca].filter((x) => cb.has(x)));
      const B = repo.commits[base].tree, O = repo.commits[cur].tree, T = repo.commits[other].tree, merged = new Map(), conflicts = [];
      for (const p of new Set([...B.keys(), ...O.keys(), ...T.keys()])) {
        const b = B.get(p), o = O.get(p), t2 = T.get(p);
        const pick = o === t2 ? o : o === b ? t2 : t2 === b ? o : (conflicts.push(p), o);
        if (pick != null) merged.set(p, pick);
      }
      if (conflicts.length) return { err: `CONFLICT (content): Merge conflict in ${conflicts[0]}\nThe practice terminal stops here: in a real terminal you would now edit the file, then git add and git commit.\n`, code: 1 };
      setTree(sh, root, repo, O, merged);
      const id = repo.commits.length;
      repo.commits.push({ msg: mi >= 0 ? opts[mi + 1] : `Merge branch '${name}'`, parents: [cur, other], tree: new Map(merged) });
      repo.refs[repo.head] = id;
      return { out: quiet ? '' : "Merge made by the 'ort' strategy.\n" };
    }
    if (sub === 'restore') {
      const staged = opts.includes('--staged') || opts.includes('-S');
      const files = opts.filter((a) => !a.startsWith('-'));
      if (!files.length) return { err: 'fatal: you must specify path(s) to restore\n', code: 128 };
      const head = tipTree(repo, repo.head);
      for (const f of files) {
        const rel = relArg(f);
        const scope = (p) => rel === '' || p === rel || p.startsWith(rel + '/');
        if (staged) {
          const ps = [...new Set([...repo.index.keys(), ...head.keys()])].filter(scope);
          if (!ps.length) return { err: `error: pathspec '${f}' did not match any file(s) known to git\n`, code: 1 };
          ps.forEach((p) => { if (head.has(p)) repo.index.set(p, head.get(p)); else repo.index.delete(p); });
        } else {
          const ps = [...repo.index.keys()].filter(scope);
          if (!ps.length) return { err: `error: pathspec '${f}' did not match any file(s) known to git\n`, code: 1 };
          ps.forEach((p) => { const abs = root + '/' + p, old = sh.fs.get(abs); sh.fs.set(abs, { data: repo.index.get(p), mode: old && !old.dir ? old.mode : 0o644 }); });
        }
      }
      return {};
    }
    if (sub === 'config') return {};
    return { err: `git: '${sub}' is not supported in the practice terminal\n`, code: 1 };
  }
  // What the grader compares: per repository, the current branch, each branch's first-parent
  // commit messages and tracked files, and `git status --short`.
  function gitState(sh) {
    return Object.keys(sh.repos).sort(cmpC).map((root) => {
      const repo = sh.repos[root], branches = {};
      for (const n of Object.keys(repo.refs).filter((n) => repo.refs[n] != null).sort(cmpC)) {
        const msgs = []; let c = repo.refs[n];
        while (c != null) { msgs.push(repo.commits[c].msg); c = repo.commits[c].parents[0]; }
        branches[n] = { commits: msgs, files: [...repo.commits[repo.refs[n]].tree.keys()].sort(cmpC) };
      }
      return { repo: relOf(HOME, root) || '.', head: repo.head, branches, status: statusLines(sh, root, repo) };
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
