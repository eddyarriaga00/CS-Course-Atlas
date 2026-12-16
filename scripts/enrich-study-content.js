// Reproducible, additive enrichment using the existing bilingual curriculum.
// Only comments are inserted into programs; executable source is preserved byte for byte.
const fs = require('fs'), vm = require('vm');
const load = (file, key) => { const context = { window: {} }; vm.runInNewContext(fs.readFileSync(file, 'utf8'), context); return context.window[key]; };
const ef = 'js/course-examples.js', cf = 'js/course-curriculum.js';
const examples = load(ef, 'COURSE_EXAMPLES'), curriculum = load(cf, 'COURSE_CURRICULUM');
let programs = 0, questions = 0, worked = 0;
const report = [];
for (const [id, module] of Object.entries(examples.modules)) {
  const lesson = curriculum.modules[id];
  let annotated = 0;
  for (const [index, example] of [module.main, ...(module.sets || [])].entries()) {
    for (const [language, original] of Object.entries(example.code || {})) {
      if (language === 'paper') { worked++; continue; }
      if (typeof original !== 'string' || original.includes('Atlas study guide:')) continue;
      const topic = index ? example.title?.en || example.topic : id;
      // The conceptual paragraph is shared across language implementations; existing
      // language-specific inline notes remain next to the statements they explain.
      const concept = index ? (example.explanation?.en || example.description?.en || '').split(/\n\s*\n/)[0] : lesson.whyItMatters?.en || '';
      const description = index ? example.description?.en : (lesson.objectives?.en || []).slice(0, 2).join(' ');
      const text = [`Atlas study guide: ${topic}`, concept, description].filter(Boolean).join('\n\n');
      const lines = text.split('\n').flatMap(line => line.match(/.{1,96}(?:\s|$)|\S+/g) || ['']).map(line => line.trim());
      let header;
      if (language === 'html') header = '<!--\n' + lines.join('\n').replace(/--/g, '—') + '\n-->\n';
      else { const prefix = ['python', 'bash'].includes(language) ? '#' : language === 'assembly' ? ';' : language === 'sql' ? '--' : '//'; header = lines.map(line => `${prefix} ${line}`).join('\n') + '\n'; }
      // Preserve shebangs and Python encoding declarations at the start of a file.
      let offset = 0;
      if (original.startsWith('#!')) offset = original.indexOf('\n') + 1;
      if (language === 'python') { const match = original.slice(offset).match(/^#[^\n]*coding[:=][^\n]*\n/); if (match) offset += match[0].length; }
      if (language === 'html') { const match = original.match(/^\s*<!doctype[^>]*>\s*/i); if (match) offset = match[0].length; }
      // These demonstrations print source line numbers. Put their study notes at
      // the end so tracebacks and __LINE__ still match the recorded output.
      const lineSensitive = new Set(['python-files-errors/5/python', 'c-preprocessor-build/0/c', 'c-preprocessor-build/2/c', 'se-debugging/1/python', 'sp-tooling/5/c']);
      example.code[language] = lineSensitive.has(`${id}/${index}/${language}`)
        ? original + '\n' + header
        : original.slice(0, offset) + header + original.slice(offset);
      annotated++; programs++;
    }
  }
  // Keep all existing question indices and append two term-discrimination questions.
  const defs = lesson.definitions || [];
  let added = 0;
  for (let i = 0; i < Math.min(2, defs.length); i++) {
    const choices = [defs[i], ...defs.filter((_, n) => n !== i)].slice(0, 4);
    if (choices.length !== 4 || choices.some(d => !d.definition?.en || !d.definition?.es)) continue;
    const question = { en: `Which explanation correctly describes ${defs[i].term.en}?`, es: `¿Qué explicación describe correctamente ${defs[i].term.es}?` };
    if (lesson.quiz.some(q => q.question.en === question.en)) continue;
    const correct = (i + id.length) % 4;
    const ordered = choices.slice(1); ordered.splice(correct, 0, choices[0]);
    lesson.quiz.push({ question, options: { en: ordered.map(d => d.definition.en), es: ordered.map(d => d.definition.es) }, correct,
      explanation: { en: `${defs[i].term.en}: ${defs[i].definition.en} The other choices describe ${choices.slice(1).map(d => d.term.en).join(', ')}.`, es: `${defs[i].term.es}: ${defs[i].definition.es} Las otras opciones describen ${choices.slice(1).map(d => d.term.es).join(', ')}.` } });
    questions++; added++;
  }
  report.push({ module: id, annotated, quizzesAdded: added });
}
for (const [file, key, data] of [[ef, 'COURSE_EXAMPLES', examples], [cf, 'COURSE_CURRICULUM', curriculum]]) {
  const original = fs.readFileSync(file, 'utf8');
  const start = original.indexOf(`window.${key} =`);
  if (start < 0) throw Error(`Cannot find data assignment in ${file}`);
  fs.writeFileSync(file, original.slice(0, start) + `window.${key} = ` + JSON.stringify(data, null, 2) + ';\n');
}
fs.writeFileSync('docs/reports/study-enrichment.json', JSON.stringify({ programs, questions, workedExamplesPreserved: worked, modules: report }, null, 2) + '\n');
console.log({programs, questions, workedExamplesPreserved: worked});
