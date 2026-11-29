// 健康记录：血压/血糖/体重/体温的本地记录与分级提示
// 数据存 localStorage，仅本机保存。

export type MetricType = 'bp' | 'glucose' | 'weight' | 'temperature';

export interface HealthRecord {
  id: string;
  type: MetricType;
  time: string; // ISO 时间
  systolic?: number;
  diastolic?: number;
  heartRate?: number;
  glucose?: number;
  glucoseType?: string;
  weight?: number;
  temperature?: number;
  note?: string;
}

const KEY = 'zhenzhi_health_records_v1';

export function loadRecords(): HealthRecord[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as HealthRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveRecords(records: HealthRecord[]): void {
  localStorage.setItem(KEY, JSON.stringify(records));
}

export function addRecord(record: HealthRecord): HealthRecord[] {
  const list = loadRecords();
  const next = [{ ...record, id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}` }, ...list].slice(0, 500);
  saveRecords(next);
  return next;
}

export function removeRecord(id: string): HealthRecord[] {
  const next = loadRecords().filter((r) => r.id !== id);
  saveRecords(next);
  return next;
}

export interface Grade {
  label: string;
  color: string;
  advice: string;
}

// 血压分级（中国标准）
export function gradeBp(systolic: number, diastolic: number): Grade {
  if (systolic < 120 && diastolic < 80) return { label: '正常', color: '#0D7C66', advice: '血压正常，继续保持。' };
  if (systolic < 140 && diastolic < 90) return { label: '正常高值', color: '#F59E0B', advice: '血压偏高，建议改善生活方式并定期监测。' };
  if (systolic < 160 && diastolic < 100) return { label: '1 级高血压', color: '#E76F51', advice: '建议到心血管内科就诊，评估是否需治疗。' };
  return { label: '2 级及以上高血压', color: '#E76F51', advice: '请尽快到心血管内科就诊，规范治疗。' };
}

// 血糖分级（空腹）
export function gradeGlucose(value: number, type = '空腹'): Grade {
  if (type.includes('空腹')) {
    if (value < 6.1) return { label: '正常', color: '#0D7C66', advice: '空腹血糖正常。' };
    if (value < 7.0) return { label: '空腹血糖受损', color: '#F59E0B', advice: '糖尿病前期，建议复查或做糖耐量试验。' };
    return { label: '糖尿病可能', color: '#E76F51', advice: '建议尽快到内分泌科就诊，明确诊断。' };
  }
  // 餐后 2 小时
  if (value < 7.8) return { label: '正常', color: '#0D7C66', advice: '餐后血糖正常。' };
  if (value < 11.1) return { label: '糖耐量异常', color: '#F59E0B', advice: '建议做糖耐量试验进一步评估。' };
  return { label: '糖尿病可能', color: '#E76F51', advice: '建议尽快到内分泌科就诊。' };
}

// 体温分级
export function gradeTemperature(value: number): Grade {
  if (value < 37.3) return { label: '正常', color: '#0D7C66', advice: '体温正常。' };
  if (value < 38) return { label: '低热', color: '#F59E0B', advice: '低热，注意休息与补水，观察变化。' };
  if (value < 39) return { label: '中度发热', color: '#E76F51', advice: '建议对症退热，必要时就医。' };
  return { label: '高热', color: '#E76F51', advice: '高热，建议及时就医，尤其老人儿童。' };
}
