// 用药提醒：用药计划 + 每日服药打卡（本地保存）

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  times: string[]; // 服药时间点，如 ['08:00', '12:00', '20:00']
  note?: string;
  active: boolean;
}

const KEY = 'zhenzhi_medications_v1';
const LOG_KEY = 'zhenzhi_medication_log_v1';

export function loadMedications(): Medication[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Medication[]) : [];
  } catch {
    return [];
  }
}

export function saveMedications(list: Medication[]): void {
  localStorage.setItem(KEY, JSON.stringify(list));
}

export function addMedication(m: Omit<Medication, 'id' | 'active'>): Medication[] {
  const list = loadMedications();
  const next = [...list, { ...m, id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, active: true }];
  saveMedications(next);
  return next;
}

export function removeMedication(id: string): Medication[] {
  const next = loadMedications().filter((m) => m.id !== id);
  saveMedications(next);
  return next;
}

export function toggleMedication(id: string): Medication[] {
  const next = loadMedications().map((m) => (m.id === id ? { ...m, active: !m.active } : m));
  saveMedications(next);
  return next;
}

// 今日打卡：记录某药某时间点是否已服
export function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function loadLog(): Record<string, string[]> {
  try {
    const raw = localStorage.getItem(LOG_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
  } catch {
    return {};
  }
}

export function toggleTaken(medicationId: string, time: string): Record<string, string[]> {
  const log = loadLog();
  const day = todayKey();
  const key = `${day}:${medicationId}`;
  const taken = log[key] || [];
  const next = taken.includes(time) ? taken.filter((t) => t !== time) : [...taken, time];
  log[key] = next;
  localStorage.setItem(LOG_KEY, JSON.stringify(log));
  return log;
}

export function isTaken(log: Record<string, string[]>, medicationId: string, time: string): boolean {
  const key = `${todayKey()}:${medicationId}`;
  return (log[key] || []).includes(time);
}
