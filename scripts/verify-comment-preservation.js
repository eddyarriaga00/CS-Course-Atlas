// Compare the annotated catalog with the starting branch's committed source.
const fs = require('fs'), vm = require('vm'), {execFileSync} = require('child_process');
const load = text => {const s={window:{}}; vm.runInNewContext(text,s); return s.window.COURSE_EXAMPLES.modules;};
const before = load(execFileSync('git',['show',`${process.argv[2] || '8a25641'}:js/course-examples.js`],{maxBuffer:64*1024*1024,encoding:'utf8'}));
const after = load(fs.readFileSync('js/course-examples.js','utf8'));
let checked=0;
for(const [id,m] of Object.entries(before)) {
 const old=[m.main,...m.sets], next=[after[id].main,...after[id].sets];
 for(let i=0;i<old.length;i++) {
  if(JSON.stringify(old[i].output)!==JSON.stringify(next[i].output)) throw Error(id+': output changed');
  for(const [lang,code] of Object.entries(old[i].code)) {
   const actual=next[i].code[lang];
   if(lang==='paper') {if(JSON.stringify(code)!==JSON.stringify(actual)) throw Error(id+': worked steps changed');continue;}
   // Verify exactly one inserted contiguous block, with all prior bytes preserved.
   let prefix=0;while(prefix<code.length&&code[prefix]===actual[prefix])prefix++;
   const extra=actual.length-code.length;
   if(extra<=0||actual.slice(0,prefix)+actual.slice(prefix+extra)!==code)throw Error(`${id}/${i}/${lang}: executable source changed`);
   if(!actual.includes('Atlas study guide:'))throw Error(id+': unexpected insertion');
   checked++;
  }
 }
}
console.log(`Verified ${checked} annotated programs: original bytes and expected outputs preserved; worked-paper examples unchanged.`);
