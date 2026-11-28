// 数据一致性校验脚本：量表计分/分档、id/slug 唯一、文章字数
// 用法：node scripts/validate-data.mjs
import { build } from 'esbuild';
import { writeFileSync, rmSync } from 'fs';
import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const entryTs = path.join(__dirname, '.validate-entry.ts');
const outCjs = path.join(__dirname, '.validate-entry.cjs');

const entry = `
import { clinicalScales, scaleCategories } from '../src/data/clinicalScales';
import { clinicalGuidelines } from '../src/data/guidelines';
import { mockArticles } from '../src/data/mockArticles';

const problems = [];
const maxOpt = (opts) => Math.max(...opts.map((o) => o.score));

for (const s of clinicalScales) {
  let expectedMax = 0;
  for (const q of s.questions) {
    const opts = q.options ?? s.options;
    if (!opts || opts.length === 0) { problems.push('[scale:' + s.id + '] 无选项'); continue; }
    for (const o of opts) {
      if (!Number.isInteger(o.score) || o.score < 0) problems.push('[scale:' + s.id + '] 选项分值非负整数: ' + o.label + '=' + o.score);
    }
    expectedMax += maxOpt(opts);
  }
  if (expectedMax !== s.maxScore) problems.push('[scale:' + s.id + '] maxScore 应为 ' + expectedMax + '，实际 ' + s.maxScore);
  const it = s.interpretations.slice().sort((a, b) => a.min - b.min);
  if (it.length === 0) { problems.push('[scale:' + s.id + '] 无分档'); continue; }
  if (it[0].min !== 0) problems.push('[scale:' + s.id + '] 首档 min=' + it[0].min + '（应为 0）');
  if (it[it.length - 1].max !== s.maxScore) problems.push('[scale:' + s.id + '] 末档 max=' + it[it.length - 1].max + '（应为 ' + s.maxScore + '）');
  for (let i = 0; i < it.length - 1; i++) {
    if (it[i].max + 1 !== it[i + 1].min) problems.push('[scale:' + s.id + '] 分档不连续: ' + it[i].max + ' → ' + it[i + 1].min);
    if (it[i].min > it[i].max) problems.push('[scale:' + s.id + '] 档位 min>max');
  }
}

const scaleIds = new Set();
for (const s of clinicalScales) {
  if (scaleIds.has(s.id)) problems.push('[scale dup] ' + s.id);
  scaleIds.add(s.id);
}
const guideIds = new Set();
for (const g of clinicalGuidelines) {
  if (guideIds.has(g.id)) problems.push('[guide dup] ' + g.id);
  guideIds.add(g.id);
}
const articleSlugs = new Set();
for (const a of mockArticles) {
  if (articleSlugs.has(a.slug)) problems.push('[article dup] ' + a.slug);
  articleSlugs.add(a.slug);
}

const cjk = (str) => (str.match(/[\\u4e00-\\u9fff]/g) || []).length;
const articleMin = mockArticles.reduce((acc, a) => Math.min(acc, cjk(a.content)), Infinity);

console.log(JSON.stringify({
  scales: clinicalScales.length,
  scaleCategories: scaleCategories.length,
  guidelines: clinicalGuidelines.length,
  articles: mockArticles.length,
  articleMinCjkChars: articleMin,
  problems: problems.length,
  sampleProblems: problems.slice(0, 60),
}, null, 2));
`;

writeFileSync(entryTs, entry, 'utf8');
await build({
  entryPoints: [entryTs],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile: outCjs,
  logLevel: 'silent',
});
await import(pathToFileURL(outCjs).href);
rmSync(entryTs);
rmSync(outCjs);
