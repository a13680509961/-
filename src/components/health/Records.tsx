import { useState } from 'react';
import { Droplets, Activity, Scale, Thermometer, Trash2, TrendingUp } from 'lucide-react';
import {
  loadRecords, addRecord, removeRecord, gradeBp, gradeGlucose, gradeTemperature,
  type MetricType, type HealthRecord,
} from '@/utils/healthRecords';
import { calcBmi } from '@/utils/healthTools';

const metrics: { id: MetricType; name: string; icon: typeof Activity }[] = [
  { id: 'bp', name: '血压', icon: Activity },
  { id: 'glucose', name: '血糖', icon: Droplets },
  { id: 'weight', name: '体重', icon: Scale },
  { id: 'temperature', name: '体温', icon: Thermometer },
];

function TrendChart({ series, labels }: { series: { name: string; color: string; values: (number | null)[] }[]; labels: string[] }) {
  const W = 560, H = 160, PAD = 28;
  const all = series.flatMap((s) => s.values.filter((v): v is number => v != null));
  if (all.length === 0) return null;
  const min = Math.min(...all), max = Math.max(...all);
  const span = max - min || 1;
  const n = labels.length;
  const x = (i: number) => PAD + (i * (W - PAD * 2)) / Math.max(n - 1, 1);
  const y = (v: number) => H - PAD - ((v - min) / span) * (H - PAD * 2);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
      {[0.25, 0.5, 0.75].map((t) => (
        <line key={t} x1={PAD} x2={W - PAD} y1={H - PAD - t * (H - PAD * 2)} y2={H - PAD - t * (H - PAD * 2)} stroke="#E7E5E4" strokeWidth="1" />
      ))}
      {series.map((s) => {
        const pts = s.values.map((v, i) => (v == null ? null : `${x(i)},${y(v)}`));
        const d = pts.filter(Boolean).join(' ');
        return (
          <g key={s.name}>
            <polyline points={d} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" />
            {s.values.map((v, i) => (v == null ? null : <circle key={i} cx={x(i)} cy={y(v)} r="3" fill={s.color} />))}
          </g>
        );
      })}
      <text x={PAD} y={H - 6} fontSize="9" fill="#A8A29E">{labels[0]}</text>
      <text x={W - PAD} y={H - 6} fontSize="9" fill="#A8A29E" textAnchor="end">{labels[labels.length - 1]}</text>
    </svg>
  );
}

export default function Records() {
  const [metric, setMetric] = useState<MetricType>('bp');
  const [records, setRecords] = useState<HealthRecord[]>(() => loadRecords());
  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');
  const [heartRate, setHeartRate] = useState('');
  const [glucose, setGlucose] = useState('');
  const [glucoseType, setGlucoseType] = useState('空腹');
  const [weight, setWeight] = useState('');
  const [temperature, setTemperature] = useState('');
  const [note, setNote] = useState('');

  const list = records.filter((r) => r.type === metric).slice(0, 20);

  const submit = () => {
    const now = new Date().toISOString();
    let rec: HealthRecord = { id: '', type: metric, time: now, note: note || undefined };
    if (metric === 'bp') {
      if (!systolic || !diastolic) return;
      rec = { ...rec, systolic: parseFloat(systolic), diastolic: parseFloat(diastolic), heartRate: heartRate ? parseFloat(heartRate) : undefined };
    } else if (metric === 'glucose') {
      if (!glucose) return;
      rec = { ...rec, glucose: parseFloat(glucose), glucoseType };
    } else if (metric === 'weight') {
      if (!weight) return;
      rec = { ...rec, weight: parseFloat(weight) };
    } else {
      if (!temperature) return;
      rec = { ...rec, temperature: parseFloat(temperature) };
    }
    setRecords(addRecord(rec));
    setSystolic(''); setDiastolic(''); setHeartRate(''); setGlucose(''); setWeight(''); setTemperature(''); setNote('');
  };

  const remove = (id: string) => setRecords(removeRecord(id));

  const fmtTime = (t: string) => {
    const d = new Date(t);
    return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {metrics.map((m) => (
          <button key={m.id} onClick={() => setMetric(m.id)} className={`tag ${metric === m.id ? 'tag-active' : 'tag-default'}`}>
            <m.icon className="w-3.5 h-3.5" /> {m.name}
          </button>
        ))}
      </div>

      {/* 录入 */}
      <div className="card p-5">
        <div className="grid sm:grid-cols-4 gap-3">
          {metric === 'bp' && (
            <>
              <input className="input-base" type="number" placeholder="收缩压 mmHg" value={systolic} onChange={(e) => setSystolic(e.target.value)} />
              <input className="input-base" type="number" placeholder="舒张压 mmHg" value={diastolic} onChange={(e) => setDiastolic(e.target.value)} />
              <input className="input-base" type="number" placeholder="心率（可选）" value={heartRate} onChange={(e) => setHeartRate(e.target.value)} />
            </>
          )}
          {metric === 'glucose' && (
            <>
              <select className="input-base" value={glucoseType} onChange={(e) => setGlucoseType(e.target.value)}>
                <option>空腹</option>
                <option>餐后2小时</option>
                <option>随机</option>
              </select>
              <input className="input-base" type="number" placeholder="血糖 mmol/L" value={glucose} onChange={(e) => setGlucose(e.target.value)} />
            </>
          )}
          {metric === 'weight' && (
            <input className="input-base" type="number" placeholder="体重 kg" value={weight} onChange={(e) => setWeight(e.target.value)} />
          )}
          {metric === 'temperature' && (
            <input className="input-base" type="number" step="any" placeholder="体温 ℃" value={temperature} onChange={(e) => setTemperature(e.target.value)} />
          )}
          <input className="input-base" placeholder="备注（可选）" value={note} onChange={(e) => setNote(e.target.value)} />
          <button className="btn-primary" onClick={submit}>记录</button>
        </div>
      </div>

      {/* 趋势 */}
      {list.length >= 2 && (
        <div className="card p-5">
          <h3 className="flex items-center gap-2 font-semibold text-neutral-800 mb-3"><TrendingUp className="w-4 h-4 text-primary" /> 趋势（最近 {list.length} 次）</h3>
          {metric === 'bp' && (
            <TrendChart
              labels={[...list].reverse().map((r) => fmtTime(r.time).split(' ')[0])}
              series={[
                { name: '收缩压', color: '#E76F51', values: [...list].reverse().map((r) => r.systolic ?? null) },
                { name: '舒张压', color: '#60A5FA', values: [...list].reverse().map((r) => r.diastolic ?? null) },
              ]}
            />
          )}
          {metric === 'glucose' && (
            <TrendChart labels={[...list].reverse().map((r) => fmtTime(r.time).split(' ')[0])} series={[{ name: '血糖', color: '#0D7C66', values: [...list].reverse().map((r) => r.glucose ?? null) }]} />
          )}
          {metric === 'weight' && (
            <TrendChart labels={[...list].reverse().map((r) => fmtTime(r.time).split(' ')[0])} series={[{ name: '体重', color: '#0D7C66', values: [...list].reverse().map((r) => r.weight ?? null) }]} />
          )}
          {metric === 'temperature' && (
            <TrendChart labels={[...list].reverse().map((r) => fmtTime(r.time).split(' ')[0])} series={[{ name: '体温', color: '#E76F51', values: [...list].reverse().map((r) => r.temperature ?? null) }]} />
          )}
        </div>
      )}

      {/* 记录列表 */}
      <div className="space-y-2">
        {list.length === 0 && <p className="text-sm text-neutral-400 text-center py-6">暂无记录，添加第一条数据开始追踪。</p>}
        {list.map((r) => {
          let valueText = '';
          let grade = null;
          if (metric === 'bp' && r.systolic && r.diastolic) {
            valueText = `${r.systolic}/${r.diastolic} mmHg${r.heartRate ? ` · 心率 ${r.heartRate}` : ''}`;
            grade = gradeBp(r.systolic, r.diastolic);
          } else if (metric === 'glucose' && r.glucose) {
            valueText = `${r.glucose} mmol/L（${r.glucoseType}）`;
            grade = gradeGlucose(r.glucose, r.glucoseType);
          } else if (metric === 'weight' && r.weight) {
            valueText = `${r.weight} kg`;
            grade = { label: `BMI ${calcBmi(170, r.weight).bmi}`, color: calcBmi(170, r.weight).color, advice: '' };
          } else if (metric === 'temperature' && r.temperature) {
            valueText = `${r.temperature} ℃`;
            grade = gradeTemperature(r.temperature);
          }
          return (
            <div key={r.id} className="card p-4 flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-neutral-800">{valueText}</div>
                <div className="text-xs text-neutral-400">{fmtTime(r.time)}{r.note ? ` · ${r.note}` : ''}</div>
              </div>
              <div className="flex items-center gap-3">
                {grade && <span className="px-2.5 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: grade.color + '1a', color: grade.color }}>{grade.label}</span>}
                <button className="text-neutral-400 hover:text-warning" onClick={() => remove(r.id)}><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
