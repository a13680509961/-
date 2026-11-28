// 就医后回访：数据模型、本地持久化、回访排期与回访建议生成
// 本模块为患者端自管理回访（无后端），所有记录保存在 localStorage

const STORAGE_KEY = 'zhenzhientong_followups_v1';

export type ConditionChange = 'better' | 'same' | 'worse';
export type Adherence = 'full' | 'partial' | 'none' | 'na';
export type AdviceLevel = 'continue' | 'revisit' | 'urgent';

export interface FollowUpAdvice {
  level: AdviceLevel;
  title: string;
  summary: string;
  items: string[];
}

export interface CheckinInput {
  condition: ConditionChange;
  severity: number;
  adherence: Adherence;
  sideEffects: string[];
  temperature: number | null;
  note: string;
}

export interface FollowUpCheckin extends CheckinInput {
  advice: FollowUpAdvice;
  createdAt: number;
}

export interface FollowUpEntry {
  id: string;
  label: string;
  dueAt: number;
  status: 'pending' | 'done';
  doneAt?: number;
  checkin?: FollowUpCheckin;
}

export interface VisitRecord {
  id: string;
  /** 关联的 AI 问诊记录 id（可选） */
  resultId?: string;
  diseaseName: string;
  hospital: string;
  department: string;
  doctor: string;
  visitDate: number;
  diagnosis: string;
  doctorAdvice: string;
  medications: string;
  entries: FollowUpEntry[];
  createdAt: number;
}

export interface VisitInput {
  resultId?: string;
  diseaseName: string;
  hospital: string;
  department: string;
  doctor: string;
  visitDate: number;
  diagnosis: string;
  doctorAdvice: string;
  medications: string;
  intervalDays: number[];
}

export const conditionOptions: { value: ConditionChange; label: string; hint: string }[] = [
  { value: 'better', label: '明显好转', hint: '症状减轻或基本消失' },
  { value: 'same', label: '变化不大', hint: '与上次相比基本持平' },
  { value: 'worse', label: '有所加重', hint: '症状加重或出现新症状' },
];

export const conditionMeta: Record<ConditionChange, { label: string; className: string }> = {
  better: { label: '好转', className: 'text-primary bg-primary/10' },
  same: { label: '持平', className: 'text-caution bg-caution/soft' },
  worse: { label: '加重', className: 'text-warning bg-warning/10' },
};

export const adherenceOptions: { value: Adherence; label: string; hint: string }[] = [
  { value: 'full', label: '按时按量', hint: '严格按医嘱服药' },
  { value: 'partial', label: '偶尔漏服', hint: '有漏服或自行减量' },
  { value: 'none', label: '基本未用药', hint: '未按医嘱服药' },
  { value: 'na', label: '医生未开药', hint: '本次未使用药物' },
];

export const adherenceLabels: Record<Adherence, string> = {
  full: '按时按量',
  partial: '偶尔漏服',
  none: '基本未用药',
  na: '医生未开药',
};

export const sideEffectOptions: { id: string; name: string; severity: 'mild' | 'moderate' | 'severe' }[] = [
  { id: 'gi', name: '恶心 / 腹泻 / 胃部不适', severity: 'mild' },
  { id: 'dizzy', name: '头晕 / 嗜睡 / 乏力', severity: 'mild' },
  { id: 'rash', name: '皮疹 / 瘙痒', severity: 'moderate' },
  { id: 'jaundice', name: '皮肤或眼白发黄', severity: 'severe' },
  { id: 'breath', name: '呼吸困难 / 面唇肿胀', severity: 'severe' },
  { id: 'chest', name: '心慌 / 胸闷 / 心悸', severity: 'severe' },
];

export const departments = [
  '内科', '呼吸内科', '消化内科', '心血管内科', '神经内科', '内分泌科', '肾内科',
  '普通外科', '骨科', '泌尿外科', '神经外科', '妇科', '儿科', '眼科', '耳鼻喉科',
  '皮肤科', '口腔科', '精神心理科', '中医科', '急诊科', '其他',
];

export const planPresets: { id: string; label: string; desc: string; days: number[] }[] = [
  { id: 'standard', label: '标准回访', desc: '第 3、7、14、30 天各回访一次，适用于多数门诊常见病', days: [3, 7, 14, 30] },
  { id: 'intensive', label: '密集回访', desc: '第 1、3、7、14、30 天各回访一次，适用于急性期、术后或需密切观察', days: [1, 3, 7, 14, 30] },
  { id: 'simple', label: '简化回访', desc: '第 7、30 天各回访一次，适用于轻症或恢复较快的疾病', days: [7, 30] },
  { id: 'chronic', label: '慢病长期', desc: '第 7、14、30、90 天各回访一次，适用于高血压、糖尿病等慢病管理', days: [7, 14, 30, 90] },
];

const categoryDeptMap: Record<string, string> = {
  消化系统: '消化内科',
  呼吸系统: '呼吸内科',
  皮肤科: '皮肤科',
  泌尿系统: '泌尿外科',
  心血管系统: '心血管内科',
  心血管: '心血管内科',
  骨科: '骨科',
  骨骼肌肉: '骨科',
  五官科: '耳鼻喉科',
  神经系统: '神经内科',
  神经精神系统: '神经内科',
  精神心理: '精神心理科',
  妇科: '妇科',
  内分泌代谢: '内分泌科',
  内分泌系统: '内分泌科',
  血液系统: '内科',
};

/** 根据疾病分类推测就诊科室，用于新建就医记录的默认值 */
export function departmentFromCategory(category: string): string {
  return categoryDeptMap[category] || '内科';
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function uid(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function formatDay(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function formatDateTime(ts: number): string {
  const d = new Date(ts);
  return `${formatDay(ts)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function toDateInput(ts: number): string {
  return formatDay(ts);
}

export function fromDateInput(value: string, hour = 9): number {
  const [y, m, d] = value.split('-').map(Number);
  if (!y || !m || !d) return NaN;
  return new Date(y, m - 1, d, hour, 0, 0, 0).getTime();
}

export function addDaysToDate(ts: number, days: number): number {
  const d = new Date(ts);
  d.setDate(d.getDate() + days);
  return d.getTime();
}

export function daysBetween(from: number, to: number): number {
  const a = new Date(from);
  a.setHours(0, 0, 0, 0);
  const b = new Date(to);
  b.setHours(0, 0, 0, 0);
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

export type DueState = 'overdue' | 'today' | 'upcoming' | 'done';

export function dueState(entry: FollowUpEntry): DueState {
  if (entry.status === 'done') return 'done';
  const diff = daysBetween(Date.now(), entry.dueAt);
  if (diff < 0) return 'overdue';
  if (diff === 0) return 'today';
  return 'upcoming';
}

export function relativeDue(ts: number): string {
  const diff = daysBetween(Date.now(), ts);
  if (diff === 0) return '今天';
  if (diff === 1) return '明天';
  if (diff === 2) return '后天';
  if (diff > 0) return `${diff} 天后`;
  return `逾期 ${-diff} 天`;
}

export function severityLabel(score: number): string {
  if (score <= 3) return '轻微';
  if (score <= 6) return '中等';
  if (score <= 8) return '明显';
  return '严重';
}

export function parsePlanDays(text: string): number[] {
  return Array.from(
    new Set(
      text
        .split(/[^0-9]+/)
        .map((s) => Number(s))
        .filter((n) => Number.isFinite(n) && n > 0 && n <= 365)
    )
  ).sort((a, b) => a - b);
}

function buildEntries(visitDate: number, days: number[]): FollowUpEntry[] {
  const base = new Date(visitDate);
  return days
    .slice()
    .sort((a, b) => a - b)
    .map((day) => {
      const due = new Date(base.getFullYear(), base.getMonth(), base.getDate() + day, 9, 0, 0, 0);
      return {
        id: uid('fu'),
        label: `第 ${day} 天回访`,
        dueAt: due.getTime(),
        status: 'pending' as const,
      };
    });
}

function readAll(): VisitRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as VisitRecord[]) : [];
  } catch {
    return [];
  }
}

function writeAll(list: VisitRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (e) {
    console.error('Failed to save follow-up records:', e);
  }
}

export function loadVisits(): VisitRecord[] {
  return readAll()
    .map((v) => ({ ...v, entries: [...(v.entries || [])].sort((a, b) => a.dueAt - b.dueAt) }))
    .sort((a, b) => b.visitDate - a.visitDate);
}

export function loadVisit(id: string): VisitRecord | null {
  const found = readAll().find((v) => v.id === id);
  if (!found) return null;
  return { ...found, entries: [...(found.entries || [])].sort((a, b) => a.dueAt - b.dueAt) };
}

export function findVisitByResult(resultId: string): VisitRecord | undefined {
  return readAll().find((v) => v.resultId === resultId);
}

export function createVisit(input: VisitInput): VisitRecord {
  const days = input.intervalDays.length > 0 ? input.intervalDays : [7];
  const record: VisitRecord = {
    id: uid('visit'),
    resultId: input.resultId,
    diseaseName: input.diseaseName,
    hospital: input.hospital,
    department: input.department,
    doctor: input.doctor,
    visitDate: input.visitDate,
    diagnosis: input.diagnosis,
    doctorAdvice: input.doctorAdvice,
    medications: input.medications,
    entries: buildEntries(input.visitDate, days),
    createdAt: Date.now(),
  };
  const all = readAll();
  all.unshift(record);
  writeAll(all);
  return record;
}

export function deleteVisit(id: string): void {
  writeAll(readAll().filter((v) => v.id !== id));
}

export function deleteFollowUpEntry(visitId: string, entryId: string): VisitRecord | null {
  const all = readAll();
  const visit = all.find((v) => v.id === visitId);
  if (!visit) return null;
  visit.entries = (visit.entries || []).filter((e) => e.id !== entryId);
  writeAll(all);
  return { ...visit, entries: [...visit.entries].sort((a, b) => a.dueAt - b.dueAt) };
}

export function addFollowUpEntry(visitId: string, dueAt: number, label: string): VisitRecord | null {
  const all = readAll();
  const visit = all.find((v) => v.id === visitId);
  if (!visit) return null;
  visit.entries = [
    ...(visit.entries || []),
    {
      id: uid('fu'),
      label: label.trim() || `加访 · ${formatDay(dueAt).slice(5)}`,
      dueAt,
      status: 'pending' as const,
    },
  ];
  writeAll(all);
  return { ...visit, entries: [...visit.entries].sort((a, b) => a.dueAt - b.dueAt) };
}

export function submitCheckin(visitId: string, entryId: string, input: CheckinInput): VisitRecord | null {
  const all = readAll();
  const visit = all.find((v) => v.id === visitId);
  if (!visit) return null;
  const entry = (visit.entries || []).find((e) => e.id === entryId);
  if (!entry) return null;
  const now = Date.now();
  entry.status = 'done';
  entry.doneAt = now;
  entry.checkin = {
    ...input,
    advice: generateAdvice(input, visit.diseaseName),
    createdAt: now,
  };
  writeAll(all);
  return { ...visit, entries: [...visit.entries].sort((a, b) => a.dueAt - b.dueAt) };
}

export function nextPendingEntry(visit: VisitRecord): FollowUpEntry | undefined {
  return [...(visit.entries || [])]
    .filter((e) => e.status === 'pending')
    .sort((a, b) => a.dueAt - b.dueAt)[0];
}

export function visitProgress(visit: VisitRecord): { done: number; total: number; percent: number } {
  const total = (visit.entries || []).length;
  const done = (visit.entries || []).filter((e) => e.status === 'done').length;
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}

export function latestCheckinEntry(visit: VisitRecord): FollowUpEntry | undefined {
  return [...(visit.entries || [])]
    .filter((e) => e.status === 'done' && e.checkin)
    .sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0))[0];
}

export function countStats(visits: VisitRecord[]): { pending: number; overdue: number; today: number; done: number } {
  let pending = 0;
  let overdue = 0;
  let today = 0;
  let done = 0;
  for (const visit of visits) {
    for (const entry of visit.entries || []) {
      if (entry.status === 'done') {
        done += 1;
        continue;
      }
      pending += 1;
      const state = dueState(entry);
      if (state === 'overdue') overdue += 1;
      if (state === 'today') today += 1;
    }
  }
  return { pending, overdue, today, done };
}

/** 根据本次回访登记内容生成随访建议（规则透明，不替代医生判断） */
export function generateAdvice(input: CheckinInput, diseaseName?: string): FollowUpAdvice {
  const severe = input.sideEffects.filter((id) => sideEffectOptions.find((o) => o.id === id)?.severity === 'severe');
  const moderate = input.sideEffects.filter((id) => sideEffectOptions.find((o) => o.id === id)?.severity === 'moderate');
  const nameOf = (id: string) => sideEffectOptions.find((o) => o.id === id)?.name || id;

  const temp = input.temperature;
  const highFever = temp !== null && temp >= 39;
  const fever = temp !== null && temp >= 38.5;
  const target = diseaseName ? `「${diseaseName}」` : '本次就诊疾病';

  // 1. 需要尽快就医
  if (severe.length > 0 || highFever || (input.condition === 'worse' && input.severity >= 7)) {
    const reasons: string[] = [];
    if (severe.length > 0) reasons.push(`出现${severe.map(nameOf).join('、')}等需要警惕的不良反应`);
    if (highFever) reasons.push(`体温 ${temp}℃ 已达高热`);
    if (input.condition === 'worse' && input.severity >= 7) reasons.push('症状明显加重且程度较重');
    return {
      level: 'urgent',
      title: '建议今天尽快就医（必要时急诊）',
      summary: `本次回访发现${reasons.join('；')}，已超出居家观察范围，请尽快由医生面诊评估。`,
      items: [
        '若出现呼吸困难、意识改变、持续胸痛、抽搐或高热不退，请立即拨打 120 或前往最近医院急诊。',
        `携带用药清单、检查报告与原就诊记录，回到${target}的原接诊科室或急诊科。`,
        '在医生评估前不要自行加量、换药或叠加新的药物；如怀疑药物不良反应，先停用可疑药物并联系开药医生。',
        '记录症状出现的时间、体温与用药时间，便于医生判断病情走向。',
      ],
    };
  }

  // 2. 建议复诊
  if (
    input.condition === 'worse' ||
    input.severity >= 7 ||
    fever ||
    moderate.length > 0 ||
    (input.condition === 'same' && input.severity >= 6) ||
    (input.adherence === 'none' && input.condition !== 'better')
  ) {
    const reasons: string[] = [];
    if (input.condition === 'worse') reasons.push('症状较上次加重');
    else if (input.condition === 'same' && input.severity >= 6) reasons.push('症状持续无明显改善');
    if (input.severity >= 7) reasons.push(`症状程度较重（${input.severity}/10）`);
    if (fever) reasons.push(`体温 ${temp}℃ 提示发热`);
    if (moderate.length > 0) reasons.push(`出现${moderate.map(nameOf).join('、')}等药物相关不适`);
    if (input.adherence === 'none' && input.condition !== 'better') reasons.push('未按医嘱用药');

    const items = [
      `建议 24–48 小时内预约${target}原就诊科室复诊，带上本次记录与用药清单。`,
      '复诊前记录症状频次、体温和每次服药时间，方便医生判断疗效与是否需要调整方案。',
      '若症状继续加重或出现新的明显不适，不要等到预约时间，直接前往急诊。',
    ];
    if (moderate.length > 0) {
      items.unshift(`出现${moderate.map(nameOf).join('、')}可能与药物相关，请向医生说明，不要自行长期忍耐或加服其他药物缓解。`);
    }
    return {
      level: 'revisit',
      title: '建议 24–48 小时内复诊',
      summary: `本次回访的${reasons.join('；')}，建议由医生复核治疗方案。`,
      items,
    };
  }

  // 3. 继续按医嘱治疗
  const items = [
    '按医嘱剂量和疗程继续用药，症状缓解也不要自行提前停药或减量。',
    '保持规律作息、清淡饮食与充足饮水，恢复期避免剧烈运动与饮酒。',
    '每天用 0–10 分记录症状程度与体温，下次回访时可直接对照变化趋势。',
    '出现高热、呼吸困难、剧烈疼痛、意识改变等预警信号时立即就医，不要等待下次回访。',
  ];
  if (temp !== null && temp >= 37.3) {
    items.splice(2, 0, `体温 ${temp}℃ 属于低热，建议每 4 小时测量一次并记录，若持续 3 天以上或升至 38.5℃ 以上需复诊。`);
  }
  if (input.adherence === 'partial') {
    items.splice(1, 0, '本次存在漏服，建议用手机闹钟或分装药盒固定服药时间，保持给药间隔稳定。');
  }
  if (input.adherence === 'none') {
    items.splice(1, 0, '本次基本未用药，请确认是否因不适而停药，并尽快与开药医生确认后续用药方案。');
  }

  return {
    level: 'continue',
    title: '继续按医嘱治疗，按计划回访',
    summary: `本次回访症状${conditionMeta[input.condition].label}、程度 ${input.severity}/10（${severityLabel(input.severity)}），暂无需要立即就医的警示信号。`,
    items,
  };
}