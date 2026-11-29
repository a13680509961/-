import { Calculator } from 'lucide-react';
import Calculators from '@/components/clinical/Calculators';

export default function ClinicalTools() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 animate-fadeIn">
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
          <Calculator className="w-4 h-4" /> 临床工具
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-neutral-900 mb-3">医生工具箱 · 临床计算器</h1>
        <p className="text-neutral-500 max-w-2xl leading-relaxed">
          肾功能、心血管、危重感染、肝胆、电解质与补液等 22 个临床常用计算器与评分工具，公开公式、可溯源，辅助临床快速估算与分层。
        </p>
      </div>

      <Calculators />
    </div>
  );
}
