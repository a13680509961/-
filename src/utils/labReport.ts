// 检验检查报告解析与诊疗建议
// 说明：解析报告文本中的异常指标，并基于规则生成就医建议；不接入具体医院/医生数据。

import { labPanels, type LabItem, type LabFinding } from '@/data/labPanels';

export type Direction = 'high' | 'low';

export interface AbnormalResult {
  item: LabItem;
  direction: Direction;
  finding: LabFinding;
}

// 方向标记：↑↓ 箭头、偏高/偏低等中文、独立 H/L 标记（“阳性”表示定性检出异常，“阴性”表示正常，不作降低处理）
const HIGH_RE = /↑|偏高|增高|升高|上升|增加|超出|阳性|(^|[^a-zA-Z0-9])H([^a-zA-Z0-9]|$)/;
const LOW_RE = /↓|偏低|降低|下降|减少|低于|(^|[^a-zA-Z0-9])L([^a-zA-Z0-9]|$)/;

function detectDirection(line: string): Direction | null {
  if (HIGH_RE.test(line)) return 'high';
  if (LOW_RE.test(line)) return 'low';
  return null;
}

function escapeReg(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// 别名匹配：中文按包含匹配，英文/缩写按词边界匹配，避免“蛋白”误配“血红蛋白”、“ca”误配“ca125”等
function aliasMatch(line: string, alias: string): boolean {
  const a = alias.trim();
  if (!a) return false;
  if (/[\u4e00-\u9fff]/.test(a)) {
    return line.includes(a);
  }
  const re = new RegExp(`(^|[^a-zA-Z0-9])${escapeReg(a)}([^a-zA-Z0-9]|$)`, 'i');
  return re.test(line);
}

function resolveFinding(item: LabItem, direction: Direction): LabFinding | null {
  if (item.finding) return item.high; // 发现类：阳性即命中 high 意义
  if (direction === 'high') return item.high;
  return item.low ?? null;
}

// 从报告文本中解析异常指标
export function parseLabText(text: string): AbnormalResult[] {
  const results: AbnormalResult[] = [];
  const seen = new Set<string>();
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  for (const line of lines) {
    for (const item of labPanels) {
      // 发现类：关键词命中即视为发现
      if (item.finding) {
        if (!item.aliases.some((a) => aliasMatch(line, a))) continue;
        const key = item.id;
        if (seen.has(key)) continue;
        seen.add(key);
        results.push({ item, direction: 'high', finding: item.high });
        continue;
      }
      // 检验类：需同时命中指标名 + 方向标记
      if (!item.aliases.some((a) => aliasMatch(line, a))) continue;
      const direction = detectDirection(line);
      if (!direction) continue;
      const finding = resolveFinding(item, direction);
      if (!finding) continue;
      const key = `${item.id}:${direction}`;
      if (seen.has(key)) continue;
      seen.add(key);
      results.push({ item, direction, finding });
    }
  }

  return results;
}

export interface LabAdvice {
  level: 'urgent' | 'attention' | 'observe';
  levelLabel: string;
  levelDesc: string;
  redFlags: AbnormalResult[];
  departments: string[];
  suggestions: string[];
}

export function buildLabAdvice(results: AbnormalResult[]): LabAdvice {
  const hasHigh = results.some((r) => r.finding.urgency === 'high');
  const hasMedium = results.some((r) => r.finding.urgency === 'medium');

  let level: LabAdvice['level'] = 'observe';
  if (hasHigh) level = 'urgent';
  else if (hasMedium) level = 'attention';

  const levelLabel = { urgent: '尽快就医', attention: '建议就诊', observe: '可随访观察' }[level];
  const levelDesc = {
    urgent: '检测到需要尽快处理的异常指标，建议尽快到相应科室就诊，部分情况需走急诊，请勿自行观察或随意用药。',
    attention: '存在需要关注的异常指标，建议近期预约相应科室就诊，结合症状明确诊断；症状加重随时就医。',
    observe: '异常指标多为轻度或一过性，建议先调整生活方式并定期复查；出现不适或复查仍异常再就诊。',
  }[level];

  const redFlags = results.filter((r) => r.finding.urgency === 'high');

  const deptSet = new Set<string>();
  results.forEach((r) =>
    r.finding.department.split(/[\/、,，]/).forEach((d) => {
      const t = d.trim();
      if (t) deptSet.add(t);
    }),
  );
  const departments = Array.from(deptSet);

  const suggestions: string[] = [];
  suggestions.push('本次解读仅基于报告中的异常指标，仅供参考，不能替代医生面诊。');
  suggestions.push('就诊时携带完整报告（含参考范围与历史对比），并告知既往病史与用药情况。');
  if (hasHigh) {
    suggestions.push('出现意识改变、持续胸痛、呼吸困难、大出血等急症表现时，立即拨打 120。');
  } else {
    suggestions.push('建议整理异常指标清单，按建议科室预约门诊，空腹项目提前 8 小时禁食。');
  }

  return { level, levelLabel, levelDesc, redFlags, departments, suggestions };
}
