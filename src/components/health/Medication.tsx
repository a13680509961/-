import { useEffect, useState } from 'react';
import { Plus, Trash2, Bell, BellOff, Check } from 'lucide-react';
import { loadMedications, addMedication, removeMedication, toggleMedication, loadLog, toggleTaken, isTaken, type Medication } from '@/utils/medication';

const presetTimes = [
  { t: '08:00', label: '早' },
  { t: '12:30', label: '午' },
  { t: '18:30', label: '晚' },
  { t: '21:30', label: '睡前' },
];

export default function Medication() {
  const [meds, setMeds] = useState<Medication[]>(() => loadMedications());
  const [log, setLog] = useState(() => loadLog());
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [times, setTimes] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [notify, setNotify] = useState(false);

  const add = () => {
    if (!name.trim() || times.length === 0) return;
    setMeds(addMedication({ name: name.trim(), dosage: dosage.trim() || '按医嘱', times, note: note.trim() || undefined }));
    setName(''); setDosage(''); setTimes([]); setNote('');
  };

  const toggleTime = (t: string) =>
    setTimes((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  const onToggleTaken = (id: string, t: string) => setLog(toggleTaken(id, t));
  const onRemove = (id: string) => setMeds(removeMedication(id));
  const onToggleActive = (id: string) => setMeds(toggleMedication(id));

  const enableNotify = async () => {
    if (!('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    setNotify(perm === 'granted');
    if (perm === 'granted') {
      new Notification('用药提醒已开启', { body: '提醒需保持本页面打开才能触发。' });
    }
  };

  // 页面打开期间，到点弹通知（尽力而为）
  useEffect(() => {
    if (!notify || !('Notification' in window)) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const now = new Date();
    meds.filter((m) => m.active).forEach((m) => {
      m.times.forEach((t) => {
        const [hh, mm] = t.split(':').map(Number);
        const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0, 0);
        let delay = target.getTime() - now.getTime();
        if (delay < 0) delay += 24 * 3600 * 1000;
        timers.push(setTimeout(() => {
          if (Notification.permission === 'granted') {
            new Notification(`服药提醒：${m.name}`, { body: `${m.dosage} · 现在该服药了` });
          }
        }, Math.min(delay, 2 ** 31 - 1)));
      });
    });
    return () => timers.forEach(clearTimeout);
  }, [notify, meds]);

  return (
    <div className="space-y-5">
      {/* 添加 */}
      <div className="card p-5 space-y-3">
        <div className="grid sm:grid-cols-2 gap-3">
          <input className="input-base" placeholder="药品名称 *" value={name} onChange={(e) => setName(e.target.value)} />
          <input className="input-base" placeholder="剂量（如 1 片 / 5mg）" value={dosage} onChange={(e) => setDosage(e.target.value)} />
        </div>
        <div>
          <span className="text-sm text-neutral-600">服药时间点（可多选）</span>
          <div className="flex flex-wrap gap-2 mt-2">
            {presetTimes.map((p) => (
              <button key={p.t} onClick={() => toggleTime(p.t)}
                className={`px-3 py-1.5 rounded-full border text-sm font-medium ${times.includes(p.t) ? 'bg-primary/10 border-primary text-primary' : 'border-neutral-200 text-neutral-600'}`}>
                {p.label} {p.t}
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-3">
          <input className="input-base" placeholder="备注（可选）" value={note} onChange={(e) => setNote(e.target.value)} />
          <button className="btn-primary shrink-0" onClick={add}><Plus className="w-4 h-4" /> 添加</button>
        </div>
      </div>

      {/* 通知开关 */}
      <div className="flex items-center justify-between card p-4">
        <div className="flex items-center gap-2 text-sm text-neutral-600">
          <Bell className="w-4 h-4 text-primary" /> 到点提醒（需保持本页面打开）
        </div>
        <button className={notify ? 'btn-ghost text-primary' : 'btn-ghost'} onClick={enableNotify}>
          {notify ? <><Bell className="w-4 h-4" /> 已开启</> : <><BellOff className="w-4 h-4" /> 开启提醒</>}
        </button>
      </div>

      {/* 列表 */}
      {meds.length === 0 && <p className="text-sm text-neutral-400 text-center py-6">暂无用药计划，添加第一条用药提醒。</p>}
      <div className="space-y-3">
        {meds.map((m) => (
          <div key={m.id} className={`card p-5 ${m.active ? '' : 'opacity-50'}`}>
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <div className="font-semibold text-neutral-800 flex items-center gap-2">{m.name}
                  <span className="text-xs text-neutral-500 font-normal">{m.dosage}</span>
                </div>
                {m.note && <div className="text-xs text-neutral-400">{m.note}</div>}
              </div>
              <div className="flex items-center gap-2">
                <button className="text-xs px-2.5 py-1 rounded-lg border border-neutral-200 text-neutral-600 hover:border-primary" onClick={() => onToggleActive(m.id)}>
                  {m.active ? '停用' : '启用'}
                </button>
                <button className="text-neutral-400 hover:text-warning" onClick={() => onRemove(m.id)}><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {m.times.map((t) => {
                const taken = isTaken(log, m.id, t);
                const label = presetTimes.find((p) => p.t === t)?.label || t;
                return (
                  <button key={t} onClick={() => onToggleTaken(m.id, t)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm border font-medium ${taken ? 'bg-primary/10 border-primary text-primary' : 'border-neutral-200 text-neutral-600'}`}>
                    {taken && <Check className="w-3.5 h-3.5" />} {label} {t}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
