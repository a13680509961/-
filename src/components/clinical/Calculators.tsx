import { useMemo, useState } from 'react';
import { Calculator, ChevronRight, Info, Stethoscope } from 'lucide-react';
import { clinicalTools, clinicalToolCategories, type ClinicalTool } from '@/utils/clinicalTools';

export default function Calculators() {
  const [activeId, setActiveId] = useState(clinicalTools[0].id);
  const [values, setValues] = useState<Record<string, string>>({});

  const tool = useMemo(() => clinicalTools.find((t) => t.id === activeId)!, [activeId]);
  const output = tool.calc(values);

  const selectTool = (t: ClinicalTool) => {
    setActiveId(t.id);
    setValues({});
  };

  const set = (key: string, v: string) => setValues((prev) => ({ ...prev, [key]: v }));

  return (
    <div className="grid lg:grid-cols-[280px_1fr] gap-6">
      {/* 工具列表 */}
      <aside className="lg:sticky lg:top-24 self-start rounded-2xl border border-neutral-200 bg-white p-4">
        <div className="text-xs font-medium text-neutral-400 mb-3 px-1">全部工具（{clinicalTools.length}）</div>
        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
          {clinicalToolCategories.map((cat) => {
            const items = clinicalTools.filter((t) => t.category === cat);
            if (items.length === 0) return null;
            return (
              <div key={cat}>
                <div className="text-[11px] font-semibold text-neutral-400 mb-1.5 px-1">{cat}</div>
                {items.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => selectTool(t)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left text-sm transition-colors ${
                      t.id === activeId
                        ? 'bg-primary/10 text-primary font-medium'
                        : 'text-neutral-600 hover:bg-neutral-50'
                    }`}
                  >
                    <span className="truncate">{t.name}</span>
                    {t.id === activeId && <ChevronRight className="w-4 h-4 shrink-0" />}
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      </aside>

      {/* 计算器主体 */}
      <div className="space-y-5">
        <div className="rounded-2xl border border-neutral-200 bg-white p-6">
          <div className="flex items-start gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-neutral-900">{tool.name}</h2>
              <p className="text-sm text-neutral-500 mt-1">{tool.desc}</p>
            </div>
          </div>

          {/* 输入区 */}
          <div className="grid sm:grid-cols-2 gap-4">
            {tool.inputs.map((inp) => (
              <div key={inp.key}>
                <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                  {inp.label}
                  {inp.unit && <span className="text-neutral-400 font-normal ml-1">{inp.unit}</span>}
                </label>
                {inp.options ? (
                  <select
                    value={values[inp.key] ?? inp.options[0].value}
                    onChange={(e) => set(inp.key, e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm text-neutral-800 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                  >
                    {inp.options.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="number"
                    inputMode="decimal"
                    value={values[inp.key] ?? ''}
                    placeholder={inp.placeholder}
                    onChange={(e) => set(inp.key, e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm text-neutral-800 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 结果区 */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-6">
          <div className="flex items-center gap-2 text-sm font-medium text-neutral-500 mb-4">
            <Stethoscope className="w-4 h-4 text-primary" /> 计算结果
          </div>

          <div className="grid sm:grid-cols-3 gap-4 mb-4">
            {output.results.map((res) => (
              <div key={res.label} className="rounded-xl bg-neutral-50 p-4 text-center">
                <div className="text-xs text-neutral-400 mb-1">{res.label}</div>
                <div className="text-2xl font-bold" style={{ color: res.color ?? '#0F172A' }}>{res.value}</div>
              </div>
            ))}
          </div>

          {output.level && (
            <div
              className="flex items-center gap-2 rounded-xl px-4 py-3 mb-3"
              style={{ backgroundColor: `${output.levelColor}18` }}
            >
              <span className="text-sm font-semibold" style={{ color: output.levelColor }}>{output.level}</span>
            </div>
          )}

          {output.advice && (
            <div className="flex items-start gap-2 text-sm text-neutral-600 leading-relaxed">
              <Info className="w-4 h-4 text-neutral-400 mt-0.5 shrink-0" />
              <span>{output.advice}</span>
            </div>
          )}
        </div>

        <div className="flex items-start gap-2 text-xs text-neutral-400 leading-relaxed">
          <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
          <span>依据：{tool.source}。计算结果仅供临床参考，不替代专业医师判断。</span>
        </div>
      </div>
    </div>
  );
}
