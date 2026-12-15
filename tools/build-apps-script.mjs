// Generiše apps-script/Code.gs: ubacuje listu pitanja iz assets/questions.js u šablon.
import { readFileSync, writeFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const root = new URL('../', import.meta.url);
const sandbox = { window: {} };
runInNewContext(readFileSync(new URL('assets/questions.js', root), 'utf8'), sandbox);

const questions = sandbox.window.EXCUBIA_SURVEY.segments.flatMap((s) =>
  s.questions.map((q) => ({ id: q.id, text: q.text, options: q.options }))
);

const template = readFileSync(new URL('apps-script/Code.template.gs', root), 'utf8');
const out = template.replace('/*QUESTIONS*/', JSON.stringify(questions, null, 2));
writeFileSync(new URL('apps-script/Code.gs', root), out);
console.log(`apps-script/Code.gs generisan (${questions.length} pitanja).`);
