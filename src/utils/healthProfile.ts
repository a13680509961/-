// 个人健康档案（本地保存，仅本机存储）

export interface HealthProfile {
  name?: string;
  sex?: 'male' | 'female';
  birthYear?: string;
  heightCm?: string;
  weightKg?: string;
  bloodType?: string;
  allergies: string[];
  diseases: string[];
  surgeries: string[];
  familyHistory: string[];
  medications: string[];
  emergencyContact?: string;
  updatedAt?: string;
}

const KEY = 'zhenzhi_health_profile_v1';

export const emptyProfile: HealthProfile = {
  allergies: [],
  diseases: [],
  surgeries: [],
  familyHistory: [],
  medications: [],
};

export function loadProfile(): HealthProfile {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...emptyProfile, ...(JSON.parse(raw) as HealthProfile) } : { ...emptyProfile };
  } catch {
    return { ...emptyProfile };
  }
}

export function saveProfile(profile: HealthProfile): void {
  localStorage.setItem(KEY, JSON.stringify({ ...profile, updatedAt: new Date().toISOString() }));
}

// 标签类字段的通用读写辅助
export function addTag(field: 'allergies' | 'diseases' | 'surgeries' | 'familyHistory' | 'medications', value: string): HealthProfile {
  const p = loadProfile();
  const v = value.trim();
  if (v && !p[field].includes(v)) p[field] = [...p[field], v];
  saveProfile(p);
  return p;
}

export function removeTag(field: 'allergies' | 'diseases' | 'surgeries' | 'familyHistory' | 'medications', value: string): HealthProfile {
  const p = loadProfile();
  p[field] = p[field].filter((x) => x !== value);
  saveProfile(p);
  return p;
}
