// 从 icd11-raw.json 生成 ICD-11 疾病库静态数据
// 收录 01–22 章（疾病）+ 26 章（传统医学），排除 V（功能评定）/ X（扩展码）/ 23-25（外因等非疾病章）
import { readFileSync, writeFileSync } from 'fs';

const raw = JSON.parse(readFileSync('scripts/icd11-raw.json', 'utf8'));
const entities = raw.entities; // [{ id, code, title, parent, hasChild }]

const byId = new Map(entities.map((e) => [e.id, e]));

// 顶层章节：parent 为空
const chapters = entities.filter((e) => e.parent === '');

// 章节 code -> 科室（ICD-11 中文章节）
const chapterDept = {
  '01': '感染科',
  '02': '肿瘤科',
  '03': '血液科',
  '04': '风湿免疫科',
  '05': '内分泌科',
  '06': '精神心理科',
  '07': '神经内科',
  '08': '神经内科',
  '09': '眼科',
  '10': '耳鼻喉科',
  '11': '心血管内科',
  '12': '呼吸内科',
  '13': '消化内科',
  '14': '皮肤科',
  '15': '骨科',
  '16': '泌尿外科',
  '17': '泌尿外科',
  '18': '妇产科',
  '19': '儿科',
  '20': '儿科',
  '21': '全科医学科',
  '22': '急诊科',
  '26': '中医科',
};

const includeChapters = new Set(['01','02','03','04','05','06','07','08','09','10','11','12','13','14','15','16','17','18','19','20','21','22','26']);

// 追溯叶子的章节
function chapterOf(e) {
  let cur = e;
  let guard = 0;
  while (cur && cur.parent && cur.parent !== '' && guard++ < 20) {
    const pid = cur.parent.split('/').pop();
    cur = byId.get(pid);
    if (!cur) return null;
  }
  return cur;
}

// 章节 code -> 名称
const chapterName = new Map();
for (const c of chapters) {
  chapterName.set(c.code, c.title);
}

// 关键词细化科室（针对跨专科章节）
function refineDept(name, base, chapterCode) {
  if (chapterCode === '16' || chapterCode === '17') {
    if (/女|阴道|子宫|卵巢|宫颈|月经|外阴|输卵管|盆腔|妊娠/.test(name)) return '妇科';
    if (/肾|肾炎|肾病|肾小管|肾盂/.test(name)) return '肾内科';
    if (/尿道|膀胱|前列腺|阴茎|睾丸|包皮/.test(name)) return '泌尿外科';
  }
  if (chapterCode === '22') {
    if (/骨折|关节|脱位|韧带|肌腱/.test(name)) return '骨科';
    if (/烧伤|烫伤/.test(name)) return '烧伤科';
    if (/中毒|药物/.test(name)) return '急诊科';
  }
  if (chapterCode === '02') {
    if (/乳腺/.test(name)) return '乳腺外科';
    if (/肺|支气管|胸膜/.test(name)) return '胸外科';
    if (/胃|肠|结直肠|肝|胆|胰|食管/.test(name)) return '消化内科';
    if (/淋巴|白血|骨髓/.test(name)) return '血液科';
  }
  return base;
}

const entries = [];
const chapterCount = new Map();

for (const e of entities) {
  // 只收录叶子（终末类目）且含编码
  if (e.hasChild) continue;
  if (!e.code) continue;
  const chap = chapterOf(e);
  if (!chap) continue;
  const cc = chap.code;
  if (!includeChapters.has(cc)) continue;
  if (!e.title) continue;

  // block = 直接父节点的 title（若父不是章节）
  let block = '';
  const pid = e.parent ? e.parent.split('/').pop() : '';
  const parent = pid ? byId.get(pid) : null;
  if (parent && parent.parent !== '' && parent.title) block = parent.title;

  const dept = refineDept(e.title, chapterDept[cc] || '全科医学科', cc);
  entries.push({
    code: e.code,
    name: e.title,
    chapterCode: cc,
    chapter: chap.title,
    block,
    department: dept,
  });
  chapterCount.set(cc, (chapterCount.get(cc) || 0) + 1);
}

// 章节列表（按 code 排序）
const chapterList = [];
for (const c of chapters) {
  if (!includeChapters.has(c.code)) continue;
  chapterList.push({ code: c.code, name: c.title, count: chapterCount.get(c.code) || 0 });
}
chapterList.sort((a, b) => (a.code < b.code ? -1 : 1));

const out = { source: 'WHO ICD-11 中文版 (MMS 2024-01)', total: entries.length, chapters: chapterList, entries };
writeFileSync('public/data/icd11.json', JSON.stringify(out), 'utf8');

console.log(`生成完成：${entries.length} 个疾病类目，${chapterList.length} 个章节`);
console.log('文件大小:', (JSON.stringify(out).length / 1024 / 1024).toFixed(2), 'MB');
console.log('章节分布:');
chapterList.forEach((c) => console.log(`  ${c.code} ${c.name}: ${c.count}`));
