import { useEffect, useState } from 'react';
import { Save, Plus, X, ShieldCheck } from 'lucide-react';
import { loadProfile, saveProfile, addTag, removeTag, type HealthProfile } from '@/utils/healthProfile';

const tagFields: { key: 'allergies' | 'diseases' | 'surgeries' | 'familyHistory' | 'medications'; label: string; placeholder: string }[] = [
  { key: 'allergies', label: '过敏史', placeholder: '如：青霉素过敏' },
  { key: 'diseases', label: '既往病史 / 慢性病', placeholder: '如：高血压' },
  { key: 'surgeries', label: '手术史', placeholder: '如：阑尾切除术' },
  { key: 'familyHistory', label: '家族史', placeholder: '如：糖尿病' },
  { key: 'medications', label: '长期用药', placeholder: '如：氨氯地平' },
];

export default function Profile() {
  const [profile, setProfile] = useState<HealthProfile>(() => loadProfile());
  const [tagInput, setTagInput] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  const set = (patch: Partial<HealthProfile>) => setProfile((p) => ({ ...p, ...patch }));

  const save = () => {
    saveProfile(profile);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  useEffect(() => () => { saveProfile(profile); }, []); // eslint-disable-line

  const addTagItem = (key: 'allergies' | 'diseases' | 'surgeries' | 'familyHistory' | 'medications') => {
    const v = (tagInput[key] || '').trim();
    if (!v) return;
    setProfile(addTag(key, v));
    setTagInput((t) => ({ ...t, [key]: '' }));
  };

  const removeTagItem = (key: 'allergies' | 'diseases' | 'surgeries' | 'familyHistory' | 'medications', value: string) => {
    setProfile(removeTag(key, value));
  };

  return (
    <div className="space-y-5">
      <div className="card p-6 space-y-4">
        <h3 className="font-semibold text-neutral-800">基本信息</h3>
        <div className="grid sm:grid-cols-3 gap-4">
          <label className="block"><span className="text-sm text-neutral-600">姓名（可选）</span>
            <input className="input-base mt-1" value={profile.name || ''} onChange={(e) => set({ name: e.target.value })} placeholder="称呼" /></label>
          <label className="block"><span className="text-sm text-neutral-600">性别</span>
            <div className="flex gap-2 mt-1">
              {(['male', 'female'] as const).map((s) => (
                <button key={s} onClick={() => set({ sex: s })}
                  className={`px-4 py-2 rounded-xl border text-sm font-medium ${profile.sex === s ? 'bg-primary/10 border-primary text-primary' : 'border-neutral-200 text-neutral-600'}`}>
                  {s === 'male' ? '男' : '女'}
                </button>
              ))}
            </div>
          </label>
          <label className="block"><span className="text-sm text-neutral-600">出生年份</span>
            <input className="input-base mt-1" value={profile.birthYear || ''} onChange={(e) => set({ birthYear: e.target.value })} placeholder="如 1985" /></label>
          <label className="block"><span className="text-sm text-neutral-600">身高（cm）</span>
            <input className="input-base mt-1" type="number" value={profile.heightCm || ''} onChange={(e) => set({ heightCm: e.target.value })} placeholder="170" /></label>
          <label className="block"><span className="text-sm text-neutral-600">体重（kg）</span>
            <input className="input-base mt-1" type="number" value={profile.weightKg || ''} onChange={(e) => set({ weightKg: e.target.value })} placeholder="65" /></label>
          <label className="block"><span className="text-sm text-neutral-600">血型</span>
            <select className="input-base mt-1" value={profile.bloodType || ''} onChange={(e) => set({ bloodType: e.target.value })}>
              <option value="">未选择</option>
              {['A', 'B', 'AB', 'O'].map((b) => <option key={b} value={b}>{b} 型</option>)}
            </select>
          </label>
        </div>
        <label className="block"><span className="text-sm text-neutral-600">紧急联系人（可选）</span>
          <input className="input-base mt-1" value={profile.emergencyContact || ''} onChange={(e) => set({ emergencyContact: e.target.value })} placeholder="姓名 + 电话" /></label>
      </div>

      {tagFields.map((f) => (
        <div key={f.key} className="card p-6 space-y-3">
          <h3 className="font-semibold text-neutral-800">{f.label}</h3>
          <div className="flex gap-2">
            <input className="input-base" placeholder={f.placeholder} value={tagInput[f.key] || ''}
              onChange={(e) => setTagInput((t) => ({ ...t, [f.key]: e.target.value }))}
              onKeyDown={(e) => e.key === 'Enter' && addTagItem(f.key)} />
            <button className="btn-secondary shrink-0" onClick={() => addTagItem(f.key)}><Plus className="w-4 h-4" /> 添加</button>
          </div>
          {profile[f.key].length > 0 && (
            <div className="flex flex-wrap gap-2">
              {profile[f.key].map((v) => (
                <span key={v} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-neutral-100 text-sm text-neutral-700">
                  {v}
                  <button className="text-neutral-400 hover:text-warning" onClick={() => removeTagItem(f.key, v)}><X className="w-3.5 h-3.5" /></button>
                </span>
              ))}
            </div>
          )}
        </div>
      ))}

      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 text-xs text-neutral-400"><ShieldCheck className="w-4 h-4" /> 档案仅保存在本机浏览器，不会上传。</p>
        <button className="btn-primary" onClick={save}><Save className="w-4 h-4" /> {saved ? '已保存' : '保存档案'}</button>
      </div>
    </div>
  );
}
