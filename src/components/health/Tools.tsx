import { useState } from 'react';
import { Calculator, HeartPulse, Activity, Baby, Scale, Flame, Ruler, Target } from 'lucide-react';
import {
  calcBmi, idealWeight, calcWhr, calcBmr, activityFactors, dailyCalories,
  estimateBodyFat, heartRateZones, calcPregnancy, assessCvdRisk,
} from '@/utils/healthTools';

type ToolId = 'bmi' | 'ideal' | 'whr' | 'bmr' | 'calorie' | 'fat' | 'hr' | 'pregnancy' | 'cvd';

const toolList: { id: ToolId; name: string; icon: typeof Scale }[] = [
  { id: 'bmi', name: 'BMI 指数', icon: Scale },
  { id: 'ideal', name: '理想体重', icon: Target },
  { id: 'whr', name: '腰臀比', icon: Ruler },
  { id: 'bmr', name: '基础代谢率', icon: Flame },
  { id: 'calorie', name: '每日热量', icon: Flame },
  { id: 'fat', name: '体脂率', icon: Scale },
  { id: 'hr', name: '运动心率', icon: HeartPulse },
  { id: 'pregnancy', name: '孕周预产期', icon: Baby },
  { id: 'cvd', name: '心血管风险自评', icon: Activity },
];

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-sm text-neutral-600 mb-1">{label}</span>
      {children}
    </label>
  );
}

const numInput = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input type="number" step="any" className="input-base" {...props} />
);

export default function Tools() {
  const [tool, setTool] = useState<ToolId>('bmi');

  // 各工具输入状态
  const [height, setHeight] = useState('170');
  const [weight, setWeight] = useState('65');
  const [sex, setSex] = useState<'male' | 'female'>('male');
  const [age, setAge] = useState('30');
  const [waist, setWaist] = useState('80');
  const [hip, setHip] = useState('95');
  const [factor, setFactor] = useState(1.375);
  const [goal, setGoal] = useState<'maintain' | 'lose' | 'gain'>('maintain');
  const [resting, setResting] = useState('70');
  const [lmp, setLmp] = useState('');
  const [smoker, setSmoker] = useState(false);
  const [hypertension, setHypertension] = useState(false);
  const [diabetes, setDiabetes] = useState(false);
  const [highLdl, setHighLdl] = useState(false);
  const [lowHdl, setLowHdl] = useState(false);
  const [obese, setObese] = useState(false);
  const [family, setFamily] = useState(false);

  const h = parseFloat(height) || 0;
  const w = parseFloat(weight) || 0;
  const a = parseFloat(age) || 0;

  const bmi = calcBmi(h, w);
  const ideal = idealWeight(h, sex);
  const bmr = calcBmr(sex, w, h, a);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {toolList.map((t) => (
          <button
            key={t.id}
            onClick={() => setTool(t.id)}
            className={`tag ${tool === t.id ? 'tag-active' : 'tag-default'}`}
          >
            <t.icon className="w-3.5 h-3.5" /> {t.name}
          </button>
        ))}
      </div>

      <div className="card p-6 space-y-4">
        {/* 基础信息（多数工具共用） */}
        {(tool === 'bmi' || tool === 'ideal' || tool === 'bmr' || tool === 'calorie' || tool === 'fat' || tool === 'hr') && (
          <div className="grid sm:grid-cols-3 gap-4">
            <Field label="性别">
              <div className="flex gap-2">
                {(['male', 'female'] as const).map((s) => (
                  <button key={s} onClick={() => setSex(s)}
                    className={`px-4 py-2 rounded-xl border text-sm font-medium ${sex === s ? 'bg-primary/10 border-primary text-primary' : 'border-neutral-200 text-neutral-600'}`}>
                    {s === 'male' ? '男' : '女'}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="身高（cm）">{numInput({ value: height, onChange: (e) => setHeight(e.target.value) })}</Field>
            <Field label="体重（kg）">{numInput({ value: weight, onChange: (e) => setWeight(e.target.value) })}</Field>
            {(tool === 'bmr' || tool === 'calorie' || tool === 'fat' || tool === 'hr') && (
              <Field label="年龄（岁）">{numInput({ value: age, onChange: (e) => setAge(e.target.value) })}</Field>
            )}
          </div>
        )}

        {tool === 'bmi' && (
          <ResultBox>
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-display font-bold" style={{ color: bmi.color }}>{bmi.bmi}</span>
              <span className="text-lg font-semibold" style={{ color: bmi.color }}>{bmi.category}</span>
            </div>
            <p className="text-sm text-neutral-600">{bmi.advice}</p>
            <p className="text-xs text-neutral-400">中国成人标准：低于 18.5 偏瘦 · 18.5–23.9 正常 · 24–27.9 超重 · 28 及以上肥胖</p>
          </ResultBox>
        )}

        {tool === 'ideal' && (
          <ResultBox>
            <div className="text-sm text-neutral-600">参考理想体重（Broca 法）：<span className="text-lg font-bold text-neutral-900">{ideal.broca} kg</span></div>
            <div className="text-sm text-neutral-600">健康体重区间（按 BMI 18.5–23.9）：<span className="text-lg font-bold text-primary">{ideal.range[0]} – {ideal.range[1]} kg</span></div>
            <p className="text-xs text-neutral-400">理想体重仅供参考，体型、肌肉量、骨架差异较大，不必强求单一数值。</p>
          </ResultBox>
        )}

        {tool === 'whr' && (
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="腰围（cm）">{numInput({ value: waist, onChange: (e) => setWaist(e.target.value) })}</Field>
            <Field label="臀围（cm）">{numInput({ value: hip, onChange: (e) => setHip(e.target.value) })}</Field>
            <div className="sm:col-span-2">
              <ResultBox>
                {(() => {
                  const r = calcWhr(parseFloat(waist) || 0, parseFloat(hip) || 0, sex);
                  return (
                    <>
                      <div className="text-sm text-neutral-600">腰臀比：<span className="text-lg font-bold text-neutral-900">{r.whr}</span>
                        <span className={`ml-2 text-sm font-semibold ${r.central ? 'text-warning' : 'text-primary'}`}>{r.central ? '腹型肥胖' : '正常'}</span>
                      </div>
                      <p className="text-sm text-neutral-600">{r.advice}</p>
                      <p className="text-xs text-neutral-400">判定标准：男性 ≥0.90、女性 ≥0.85 为腹型肥胖。</p>
                    </>
                  );
                })()}
              </ResultBox>
            </div>
          </div>
        )}

        {tool === 'bmr' && (
          <ResultBox>
            <div className="text-sm text-neutral-600">基础代谢率（BMR）：<span className="text-xl font-bold text-primary">{bmr} kcal/天</span></div>
            <p className="text-xs text-neutral-400">Mifflin-St Jeor 公式估算，表示静息状态下每天消耗的最低热量。</p>
          </ResultBox>
        )}

        {tool === 'calorie' && (
          <div className="space-y-4">
            <Field label="日常活动水平">
              <select className="input-base" value={factor} onChange={(e) => setFactor(parseFloat(e.target.value))}>
                {activityFactors.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
              </select>
            </Field>
            <Field label="目标">
              <div className="flex gap-2">
                {([['maintain', '维持'], ['lose', '减重'], ['gain', '增重']] as const).map(([v, l]) => (
                  <button key={v} onClick={() => setGoal(v)}
                    className={`px-4 py-2 rounded-xl border text-sm font-medium ${goal === v ? 'bg-primary/10 border-primary text-primary' : 'border-neutral-200 text-neutral-600'}`}>
                    {l}
                  </button>
                ))}
              </div>
            </Field>
            <ResultBox>
              {(() => {
                const r = dailyCalories(bmr, factor, goal);
                return (
                  <>
                    <div className="text-sm text-neutral-600">每日消耗（TDEE）：<span className="text-lg font-bold text-neutral-900">{r.tdee} kcal</span></div>
                    <div className="text-sm text-neutral-600">建议每日摄入：<span className="text-xl font-bold text-primary">{r.target} kcal</span></div>
                    <p className="text-xs text-neutral-400">减重建议每日热量缺口约 300–500 kcal，切勿过度节食。</p>
                  </>
                );
              })()}
            </ResultBox>
          </div>
        )}

        {tool === 'fat' && (
          <ResultBox>
            {(() => {
              const bf = estimateBodyFat(bmi.bmi, a, sex);
              return (
                <>
                  <div className="text-sm text-neutral-600">估算体脂率：<span className="text-xl font-bold text-primary">{bf}%</span></div>
                  <p className="text-xs text-neutral-400">BMI 法估算，误差较大，精确测量请用体脂秤或专业体成分仪。</p>
                </>
              );
            })()}
          </ResultBox>
        )}

        {tool === 'hr' && (
          <div className="space-y-4">
            <Field label="静息心率（次/分，默认 70）">{numInput({ value: resting, onChange: (e) => setResting(e.target.value) })}</Field>
            <ResultBox>
              {(() => {
                const r = heartRateZones(a, parseFloat(resting) || 70);
                return (
                  <>
                    <div className="text-sm text-neutral-600">最大心率（估算）：<span className="text-lg font-bold text-neutral-900">{r.max} 次/分</span></div>
                    <div className="space-y-2 mt-2">
                      {r.zones.map((z) => (
                        <div key={z.name} className="flex items-center justify-between text-sm">
                          <span className="text-neutral-700">{z.name} <span className="text-neutral-400">· {z.desc}</span></span>
                          <span className="font-semibold text-primary">{z.range[0]} – {z.range[1]}</span>
                        </div>
                      ))}
                    </div>
                  </>
                );
              })()}
            </ResultBox>
          </div>
        )}

        {tool === 'pregnancy' && (
          <div className="space-y-4">
            <Field label="末次月经首日（LMP）">
              <input type="date" className="input-base" value={lmp} onChange={(e) => setLmp(e.target.value)} />
            </Field>
            {lmp && (
              <ResultBox>
                {(() => {
                  const r = calcPregnancy(new Date(lmp));
                  return (
                    <>
                      <div className="text-sm text-neutral-600">当前孕周：<span className="text-xl font-bold text-primary">{r.weeks} 周 + {r.days} 天</span>（{r.trimester}）</div>
                      <div className="text-sm text-neutral-600">预产期：<span className="text-lg font-bold text-neutral-900">{r.edd}</span></div>
                      <p className="text-xs text-neutral-400">{r.advice}</p>
                    </>
                  );
                })()}
              </ResultBox>
            )}
          </div>
        )}

        {tool === 'cvd' && (
          <div className="space-y-3">
            <p className="text-sm text-neutral-500">勾选您存在的心血管危险因素：</p>
            <div className="grid sm:grid-cols-2 gap-2">
              {[
                ['smoker', '吸烟', setSmoker],
                ['hypertension', '高血压', setHypertension],
                ['diabetes', '糖尿病', setDiabetes],
                ['highLdl', '低密度脂蛋白偏高', setHighLdl],
                ['lowHdl', '高密度脂蛋白偏低', setLowHdl],
                ['obese', '超重或肥胖', setObese],
                ['family', '早发心血管病家族史', setFamily],
              ].map(([key, label, setter]) => (
                <label key={key as string} className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-neutral-200 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 accent-[#0D7C66]"
                    checked={key === 'smoker' ? smoker : key === 'hypertension' ? hypertension : key === 'diabetes' ? diabetes : key === 'highLdl' ? highLdl : key === 'lowHdl' ? lowHdl : key === 'obese' ? obese : family}
                    onChange={(e) => (setter as React.Dispatch<React.SetStateAction<boolean>>)(e.target.checked)} />
                  <span className="text-sm text-neutral-700">{label as string}</span>
                </label>
              ))}
            </div>
            <ResultBox>
              {(() => {
                const r = assessCvdRisk({ age: a, sex, smoker, hypertension, diabetes, highLdl, lowHdl, obese, familyHistory: family });
                return (
                  <>
                    <div className="text-sm text-neutral-600">危险因素计数：<span className="text-lg font-bold text-neutral-900">{r.count}</span> 项
                      <span className="ml-2 text-sm font-semibold" style={{ color: r.color }}>{r.level}</span>
                    </div>
                    {r.factors.length > 0 && <p className="text-sm text-neutral-600 mt-1">{r.factors.join('、')}</p>}
                    <p className="text-sm text-neutral-600">{r.advice}</p>
                    <p className="text-xs text-neutral-400">本自评为危险因素分层，非精确风险预测，最终请以心血管内科评估为准。</p>
                  </>
                );
              })()}
            </ResultBox>
          </div>
        )}
      </div>

      <p className="flex items-center gap-2 text-xs text-neutral-400">
        <Calculator className="w-4 h-4" /> 以上计算采用公开通用公式，结果仅供健康参考，不能替代医生诊断。
      </p>
    </div>
  );
}

function ResultBox({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl bg-neutral-50 border border-neutral-200 p-4 space-y-2">{children}</div>;
}
