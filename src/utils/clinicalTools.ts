// 临床计算器 / 评分工具 —— 医生工具箱核心
// 采用公开、权威、可解释的医学计算公式与评分量表；结果仅供临床参考，不替代医师判断。

export interface ToolInput {
  key: string;
  label: string;
  unit?: string;
  placeholder?: string;
  options?: { label: string; value: string }[];
}

export interface ToolResult {
  label: string;
  value: string;
  color?: string;
}

export interface ToolOutput {
  results: ToolResult[];
  level?: string;
  levelColor?: string;
  advice?: string;
}

export interface ClinicalTool {
  id: string;
  name: string;
  category: string;
  desc: string;
  source: string;
  inputs: ToolInput[];
  calc: (v: Record<string, string>) => ToolOutput;
}

const num = (v: string | undefined): number => {
  const n = parseFloat(v ?? '');
  return Number.isFinite(n) ? n : 0;
};

const GREEN = '#0D7C66';
const AMBER = '#F59E0B';
const RED = '#E76F51';
const BLUE = '#60A5FA';

const r = (n: number, d = 1): number => Math.round(n * Math.pow(10, d)) / Math.pow(10, d);

export const clinicalToolCategories = [
  '通用与药量', '肾功能', '心血管', '危重与感染', '肝胆', '电解质与代谢', '补液与生活',
];

export const clinicalTools: ClinicalTool[] = [
  // ── 通用与药量 ──────────────────────────────────────────────
  {
    id: 'bsa',
    name: '体表面积（BSA）',
    category: '通用与药量',
    desc: '按身高、体重估算体表面积，用于化疗药、心指数等按体表面积给药。',
    source: 'Mosteller 公式',
    inputs: [
      { key: 'h', label: '身高', unit: 'cm', placeholder: '170' },
      { key: 'w', label: '体重', unit: 'kg', placeholder: '60' },
    ],
    calc: (v) => {
      const bsa = Math.sqrt((num(v.h) * num(v.w)) / 3600);
      return {
        results: [{ label: '体表面积', value: r(bsa, 2).toFixed(2), color: BLUE }],
        advice: '成人 BSA 一般约 1.5–2.0 m²，用于按体表面积计算给药剂量。',
      };
    },
  },
  {
    id: 'dose-per-kg',
    name: '按体重计算剂量',
    category: '通用与药量',
    desc: '按每公斤体重剂量换算单次/每日总剂量。',
    source: '药代学按体重给药法',
    inputs: [
      { key: 'w', label: '体重', unit: 'kg', placeholder: '60' },
      { key: 'd', label: '剂量', unit: 'mg/kg', placeholder: '5' },
      { key: 'freq', label: '给药频次', options: [{ label: '单次总量', value: 'once' }, { label: '每日总量（按次）', value: 'day' }] },
    ],
    calc: (v) => {
      const total = num(v.w) * num(v.d);
      return {
        results: [{ label: '总剂量', value: r(total, 1).toFixed(1), color: BLUE }],
        advice: '请结合药品说明书与肝肾功能调整，儿童/老年人需个体化。',
      };
    },
  },
  {
    id: 'dose-per-bsa',
    name: '按体表面积计算剂量',
    category: '通用与药量',
    desc: '按每平方米体表面积剂量换算总剂量（常用于化疗药）。',
    source: 'Mosteller BSA + 体表面积给药法',
    inputs: [
      { key: 'h', label: '身高', unit: 'cm', placeholder: '170' },
      { key: 'w', label: '体重', unit: 'kg', placeholder: '60' },
      { key: 'd', label: '剂量', unit: 'mg/m²', placeholder: '100' },
    ],
    calc: (v) => {
      const bsa = Math.sqrt((num(v.h) * num(v.w)) / 3600);
      const total = bsa * num(v.d);
      return {
        results: [
          { label: '体表面积', value: r(bsa, 2).toFixed(2), color: BLUE },
          { label: '总剂量', value: r(total, 1).toFixed(1), color: GREEN },
        ],
        advice: '化疗等细胞毒性药物须由专科医师按方案与耐受性综合决定。',
      };
    },
  },

  // ── 肾功能 ──────────────────────────────────────────────────
  {
    id: 'crcl',
    name: '肌酐清除率（Cockcroft-Gault）',
    category: '肾功能',
    desc: '按年龄、体重、血肌酐估算肌酐清除率，用于肾功能分级与药物剂量调整。',
    source: 'Cockcroft-Gault 公式（1976）',
    inputs: [
      { key: 'age', label: '年龄', unit: '岁', placeholder: '60' },
      { key: 'w', label: '体重', unit: 'kg', placeholder: '60' },
      { key: 'scr', label: '血肌酐', unit: 'μmol/L', placeholder: '90' },
      { key: 'sex', label: '性别', options: [{ label: '男', value: 'male' }, { label: '女', value: 'female' }] },
    ],
    calc: (v) => {
      const f = v.sex === 'female' ? 0.85 : 1;
      const scr = num(v.scr);
      const crcl = scr > 0 ? ((140 - num(v.age)) * num(v.w) * f * 1.228) / scr : 0;
      let level = '正常', color = GREEN;
      if (crcl > 0 && crcl < 60) { level = '轻度下降'; color = AMBER; }
      if (crcl > 0 && crcl < 30) { level = '明显下降'; color = RED; }
      return {
        results: [{ label: '肌酐清除率', value: `${r(crcl, 1).toFixed(1)} mL/min`, color }],
        level,
        levelColor: color,
        advice: '成人正常约 90–120 mL/min；<60 提示肾功能减退，需结合临床调整用药剂量。',
      };
    },
  },
  {
    id: 'egfr',
    name: '估算肾小球滤过率（eGFR）',
    category: '肾功能',
    desc: '按血肌酐、年龄、性别估算 eGFR，用于慢性肾脏病分期。',
    source: 'MDRD 简化公式（4 变量）',
    inputs: [
      { key: 'age', label: '年龄', unit: '岁', placeholder: '60' },
      { key: 'scr', label: '血肌酐', unit: 'μmol/L', placeholder: '90' },
      { key: 'sex', label: '性别', options: [{ label: '男', value: 'male' }, { label: '女', value: 'female' }] },
    ],
    calc: (v) => {
      const scr = num(v.scr) / 88.4; // μmol/L → mg/dL
      const f = v.sex === 'female' ? 0.742 : 1;
      const egfr = scr > 0 ? 175 * Math.pow(scr, -1.154) * Math.pow(num(v.age), -0.203) * f : 0;
      let level = '正常或偏高', color = GREEN;
      if (egfr > 0 && egfr < 90) { level = '轻度下降（G2）'; color = AMBER; }
      if (egfr > 0 && egfr < 60) { level = '中度下降（G3）'; color = AMBER; }
      if (egfr > 0 && egfr < 30) { level = '重度下降（G4）'; color = RED; }
      if (egfr > 0 && egfr < 15) { level = '肾衰竭（G5）'; color = RED; }
      return {
        results: [{ label: 'eGFR', value: `${r(egfr, 1).toFixed(1)} mL/min/1.73m²`, color }],
        level,
        levelColor: color,
        advice: 'eGFR ≥90 正常；<60 持续 3 个月以上提示慢性肾脏病，建议肾内科评估。',
      };
    },
  },

  // ── 心血管 ──────────────────────────────────────────────────
  {
    id: 'map',
    name: '平均动脉压（MAP）',
    category: '心血管',
    desc: '由收缩压与舒张压计算平均动脉压，反映器官灌注压。',
    source: 'MAP = (SBP + 2×DBP) / 3',
    inputs: [
      { key: 'sbp', label: '收缩压', unit: 'mmHg', placeholder: '120' },
      { key: 'dbp', label: '舒张压', unit: 'mmHg', placeholder: '80' },
    ],
    calc: (v) => {
      const map = (num(v.sbp) + 2 * num(v.dbp)) / 3;
      let color = GREEN;
      if (map < 65) color = RED; else if (map < 70) color = AMBER;
      return {
        results: [{ label: '平均动脉压', value: `${r(map, 1).toFixed(1)} mmHg`, color }],
        advice: '正常约 70–105 mmHg；<65 mmHg 提示灌注不足，需关注休克风险。',
      };
    },
  },
  {
    id: 'rpp',
    name: '心率血压乘积（RPP）',
    category: '心血管',
    desc: '心率 × 收缩压，反映心肌耗氧量。',
    source: 'RPP = HR × SBP',
    inputs: [
      { key: 'hr', label: '心率', unit: '次/分', placeholder: '72' },
      { key: 'sbp', label: '收缩压', unit: 'mmHg', placeholder: '120' },
    ],
    calc: (v) => {
      const rpp = num(v.hr) * num(v.sbp);
      let color = GREEN;
      if (rpp > 12000) { color = AMBER; }
      if (rpp > 15000) { color = RED; }
      return {
        results: [{ label: '心率血压乘积', value: `${Math.round(rpp)}`, color }],
        advice: '静息约 7000–9000；>12000 提示心肌耗氧增加，冠心病患者需注意。',
      };
    },
  },
  {
    id: 'chads-vasc',
    name: 'CHA₂DS₂-VASc 评分',
    category: '心血管',
    desc: '非瓣膜性房颤卒中风险评分，指导抗凝决策。',
    source: 'CHA₂DS₂-VASc（2010 ESC 指南）',
    inputs: [
      { key: 'chf', label: '心力衰竭/LVEF≤40%', options: [{ label: '否', value: '0' }, { label: '是', value: '1' }] },
      { key: 'htn', label: '高血压', options: [{ label: '否', value: '0' }, { label: '是', value: '1' }] },
      { key: 'age', label: '年龄', unit: '岁', placeholder: '70' },
      { key: 'dm', label: '糖尿病', options: [{ label: '否', value: '0' }, { label: '是', value: '1' }] },
      { key: 'stroke', label: '卒中/TIA/血栓史', options: [{ label: '否', value: '0' }, { label: '是', value: '2' }] },
      { key: 'vasc', label: '血管疾病', options: [{ label: '否', value: '0' }, { label: '是', value: '1' }] },
      { key: 'sex', label: '性别', options: [{ label: '男', value: 'male' }, { label: '女', value: 'female' }] },
    ],
    calc: (v) => {
      let score = num(v.chf) + num(v.htn) + num(v.dm) + num(v.stroke) + num(v.vasc);
      const age = num(v.age);
      if (age >= 75) score += 2; else if (age >= 65) score += 1;
      if (v.sex === 'female') score += 1;
      let level = '低危', color = GREEN, advice = '卒中风险较低，一般不需抗凝，控制危险因素即可。';
      if (score >= 2) { level = '高危'; color = RED; advice = '建议口服抗凝治疗（除非禁忌），并评估出血风险（HAS-BLED）。'; }
      else if (score === 1) { level = '中危'; color = AMBER; advice = '可考虑抗凝，需结合出血风险与患者意愿个体化决策。'; }
      return {
        results: [{ label: 'CHA₂DS₂-VASc 评分', value: `${score} 分`, color }],
        level,
        levelColor: color,
        advice,
      };
    },
  },
  {
    id: 'has-bled',
    name: 'HAS-BLED 出血评分',
    category: '心血管',
    desc: '房颤抗凝患者的出血风险评估。',
    source: 'HAS-BLED 评分',
    inputs: [
      { key: 'htn', label: '高血压', options: [{ label: '否', value: '0' }, { label: '是', value: '1' }] },
      { key: 'renal', label: '肾功能异常', options: [{ label: '否', value: '0' }, { label: '是', value: '1' }] },
      { key: 'liver', label: '肝功能异常', options: [{ label: '否', value: '0' }, { label: '是', value: '1' }] },
      { key: 'stroke', label: '卒中史', options: [{ label: '否', value: '0' }, { label: '是', value: '1' }] },
      { key: 'bleed', label: '出血史/倾向', options: [{ label: '否', value: '0' }, { label: '是', value: '1' }] },
      { key: 'inr', label: 'INR 不稳定', options: [{ label: '否', value: '0' }, { label: '是', value: '1' }] },
      { key: 'elder', label: '年龄 >65 岁', options: [{ label: '否', value: '0' }, { label: '是', value: '1' }] },
      { key: 'drug', label: '联用抗血小板/NSAIDs', options: [{ label: '否', value: '0' }, { label: '是', value: '1' }] },
      { key: 'alcohol', label: '酗酒', options: [{ label: '否', value: '0' }, { label: '是', value: '1' }] },
    ],
    calc: (v) => {
      const keys = ['htn', 'renal', 'liver', 'stroke', 'bleed', 'inr', 'elder', 'drug', 'alcohol'];
      const score = keys.reduce((s, k) => s + num(v[k]), 0);
      let level = '低出血风险', color = GREEN, advice = '出血风险较低，可按需常规抗凝。';
      if (score >= 3) { level = '高出血风险'; color = RED; advice = '出血风险高，抗凝需谨慎并加强监测、纠正可逆因素。'; }
      return {
        results: [{ label: 'HAS-BLED 评分', value: `${score} 分`, color }],
        level,
        levelColor: color,
        advice,
      };
    },
  },

  // ── 危重与感染 ──────────────────────────────────────────────
  {
    id: 'qsofa',
    name: 'qSOFA 评分',
    category: '危重与感染',
    desc: '疑似感染时快速识别脓毒症高危患者。',
    source: 'qSOFA（Sepsis-3，2016）',
    inputs: [
      { key: 'rr', label: '呼吸频率', unit: '次/分', placeholder: '18' },
      { key: 'sbp', label: '收缩压', unit: 'mmHg', placeholder: '120' },
      { key: 'gcs', label: '意识', options: [{ label: '清醒（GCS 15）', value: '0' }, { label: '意识改变（GCS<15）', value: '1' }] },
    ],
    calc: (v) => {
      let score = 0;
      if (num(v.rr) >= 22) score += 1;
      if (num(v.sbp) <= 100) score += 1;
      score += num(v.gcs);
      let level = '低风险', color = GREEN, advice = '目前脓毒症风险较低，继续观察。';
      if (score >= 2) { level = '高风险'; color = RED; advice = '疑似感染且 qSOFA≥2，提示脓毒症风险高，建议尽快就医评估。'; }
      return {
        results: [{ label: 'qSOFA 评分', value: `${score} 分`, color }],
        level,
        levelColor: color,
        advice,
      };
    },
  },
  {
    id: 'news2',
    name: 'NEWS2 早期预警评分',
    category: '危重与感染',
    desc: '综合 7 项生理参数评估病情恶化风险。',
    source: 'NEWS2（英国皇家医师学院）',
    inputs: [
      { key: 'rr', label: '呼吸频率', unit: '次/分', placeholder: '18' },
      { key: 'spo2', label: '血氧饱和度', unit: '%', placeholder: '97' },
      { key: 'o2', label: '是否吸氧', options: [{ label: '否', value: '0' }, { label: '是', value: '1' }] },
      { key: 'temp', label: '体温', unit: '℃', placeholder: '36.8' },
      { key: 'sbp', label: '收缩压', unit: 'mmHg', placeholder: '120' },
      { key: 'hr', label: '心率', unit: '次/分', placeholder: '75' },
      { key: 'gcs', label: '意识', options: [{ label: '清醒', value: '0' }, { label: '对声音有反应', value: '1' }, { label: '对疼痛或无反应', value: '3' }] },
    ],
    calc: (v) => {
      const rr = num(v.rr), spo2 = num(v.spo2), o2 = v.o2 === '1', temp = num(v.temp), sbp = num(v.sbp), hr = num(v.hr);
      let s = 0;
      if (rr <= 8) s += 3; else if (rr <= 11) s += 1; else if (rr <= 20) s += 0; else if (rr <= 24) s += 2; else s += 3;
      if (!o2) { if (spo2 <= 91) s += 3; else if (spo2 <= 93) s += 2; else if (spo2 <= 95) s += 1; }
      else { if (spo2 <= 83) s += 3; else if (spo2 <= 85) s += 2; else if (spo2 <= 87) s += 1; else if (spo2 <= 92) s += 1; else if (spo2 >= 97) s += 3; }
      if (temp <= 35) s += 3; else if (temp <= 36) s += 1; else if (temp <= 38) s += 0; else if (temp <= 39) s += 1; else s += 2;
      if (sbp <= 90) s += 3; else if (sbp <= 100) s += 2; else if (sbp <= 110) s += 1; else if (sbp <= 219) s += 0; else s += 3;
      if (hr <= 40) s += 3; else if (hr <= 50) s += 1; else if (hr <= 90) s += 0; else if (hr <= 110) s += 1; else if (hr <= 130) s += 2; else s += 3;
      s += num(v.gcs);
      let level = '低风险', color = GREEN, advice = '总分 0–4，继续常规监测。';
      if (s >= 7) { level = '高风险'; color = RED; advice = '总分 ≥7，病情恶化风险高，需立即评估并考虑升级监护/呼叫急救。'; }
      else if (s >= 5) { level = '中风险'; color = AMBER; advice = '总分 5–6，需紧急评估，缩短监测间隔并通知医生。'; }
      return {
        results: [{ label: 'NEWS2 评分', value: `${s} 分`, color }],
        level,
        levelColor: color,
        advice,
      };
    },
  },

  // ── 肝胆 ────────────────────────────────────────────────────
  {
    id: 'child-pugh',
    name: 'Child-Pugh 分级',
    category: '肝胆',
    desc: '评估肝硬化患者肝功能储备与预后。',
    source: 'Child-Pugh 分级',
    inputs: [
      { key: 'bili', label: '总胆红素', unit: 'μmol/L', placeholder: '20' },
      { key: 'alb', label: '白蛋白', unit: 'g/L', placeholder: '38' },
      { key: 'inr', label: 'INR', placeholder: '1.1' },
      { key: 'ascites', label: '腹水', options: [{ label: '无', value: '1' }, { label: '轻度', value: '2' }, { label: '中重度', value: '3' }] },
      { key: 'he', label: '肝性脑病', options: [{ label: '无', value: '1' }, { label: 'Ⅰ–Ⅱ 度', value: '2' }, { label: 'Ⅲ–Ⅳ 度', value: '3' }] },
    ],
    calc: (v) => {
      const bili = num(v.bili), alb = num(v.alb), inr = num(v.inr);
      let s = 0;
      s += bili < 34 ? 1 : bili <= 50 ? 2 : 3;
      s += alb > 35 ? 1 : alb >= 28 ? 2 : 3;
      s += inr < 1.7 ? 1 : inr <= 2.3 ? 2 : 3;
      s += num(v.ascites) + num(v.he);
      let level = 'A 级', color = GREEN, advice = '肝功能代偿良好，手术耐受性相对较好。';
      if (s >= 10) { level = 'C 级'; color = RED; advice = '肝功能失代偿，预后较差，需肝病专科综合管理。'; }
      else if (s >= 7) { level = 'B 级'; color = AMBER; advice = '肝功能中度受损，需谨慎评估手术与用药风险。'; }
      return {
        results: [{ label: 'Child-Pugh 评分', value: `${s} 分（${level}）`, color }],
        level,
        levelColor: color,
        advice,
      };
    },
  },
  {
    id: 'meld',
    name: 'MELD 评分',
    category: '肝胆',
    desc: '评估终末期肝病严重程度与肝移植优先级。',
    source: 'MELD 公式（2016）',
    inputs: [
      { key: 'bili', label: '总胆红素', unit: 'μmol/L', placeholder: '30' },
      { key: 'inr', label: 'INR', placeholder: '1.2' },
      { key: 'cr', label: '肌酐', unit: 'μmol/L', placeholder: '80' },
    ],
    calc: (v) => {
      const bili = Math.max(num(v.bili) / 17.1, 1); // → mg/dL
      const inr = Math.max(num(v.inr), 1);
      const cr = Math.max(num(v.cr) / 88.4, 1); // → mg/dL
      const meld = 3.78 * Math.log(bili) + 11.2 * Math.log(inr) + 9.57 * Math.log(cr) + 6.43;
      const score = Math.max(6, Math.min(40, Math.round(meld)));
      let level = '较低', color = GREEN, advice = '肝病严重程度相对较低，定期随访。';
      if (score >= 15) { level = '较高'; color = RED; advice = '提示终末期肝病较重，建议肝病/移植中心评估。'; }
      else if (score >= 10) { level = '中等'; color = AMBER; advice = '病情中度，需肝病专科密切管理。'; }
      return {
        results: [{ label: 'MELD 评分', value: `${score} 分`, color }],
        level,
        levelColor: color,
        advice,
      };
    },
  },

  // ── 电解质与代谢 ────────────────────────────────────────────
  {
    id: 'anion-gap',
    name: '阴离子间隙（AG）',
    category: '电解质与代谢',
    desc: '识别代谢性酸中毒的类型（高 AG 或正常 AG）。',
    source: 'AG = Na⁺ − (Cl⁻ + HCO₃⁻)',
    inputs: [
      { key: 'na', label: '血钠', unit: 'mmol/L', placeholder: '140' },
      { key: 'cl', label: '血氯', unit: 'mmol/L', placeholder: '104' },
      { key: 'hco3', label: '碳酸氢根', unit: 'mmol/L', placeholder: '24' },
    ],
    calc: (v) => {
      const ag = num(v.na) - (num(v.cl) + num(v.hco3));
      let level = '正常', color = GREEN, advice = '阴离子间隙在正常范围。';
      if (ag > 12) { level = '高 AG 代谢性酸中毒'; color = RED; advice = '提示高阴离子间隙性酸中毒，常见于酮症酸中毒、乳酸酸中毒、尿毒症、中毒等，需尽快明确病因。'; }
      else if (ag < 8) { level = 'AG 偏低'; color = AMBER; advice = '见于低白蛋白血症等，需结合临床。'; }
      return {
        results: [{ label: '阴离子间隙', value: `${r(ag, 1).toFixed(1)} mmol/L`, color }],
        level,
        levelColor: color,
        advice,
      };
    },
  },
  {
    id: 'corr-calcium',
    name: '校正钙（白蛋白校正）',
    category: '电解质与代谢',
    desc: '低白蛋白时校正血钙，评估真实钙水平。',
    source: '校正钙 = 实测钙 + 0.02×(40 − 白蛋白)',
    inputs: [
      { key: 'ca', label: '实测血钙', unit: 'mmol/L', placeholder: '2.1' },
      { key: 'alb', label: '白蛋白', unit: 'g/L', placeholder: '30' },
    ],
    calc: (v) => {
      const ca = num(v.ca) + 0.02 * (40 - num(v.alb));
      let color = GREEN;
      if (ca < 2.1) color = AMBER;
      if (ca > 2.6) color = RED;
      return {
        results: [{ label: '校正钙', value: `${r(ca, 2).toFixed(2)} mmol/L`, color }],
        advice: '校正钙正常约 2.1–2.6 mmol/L；偏低提示低钙血症，偏高需排查高钙病因。',
      };
    },
  },
  {
    id: 'corr-sodium',
    name: '校正钠（高血糖校正）',
    category: '电解质与代谢',
    desc: '高血糖时的假性低钠校正。',
    source: '血糖每升高 5.6 mmol/L，血钠约校正 +1.6 mmol/L',
    inputs: [
      { key: 'na', label: '实测血钠', unit: 'mmol/L', placeholder: '130' },
      { key: 'glu', label: '血糖', unit: 'mmol/L', placeholder: '30' },
    ],
    calc: (v) => {
      const na = num(v.na) + 1.6 * (num(v.glu) - 5.6) / 5.6;
      let color = GREEN;
      if (na < 135) color = AMBER;
      if (na > 145) color = RED;
      return {
        results: [{ label: '校正血钠', value: `${r(na, 1).toFixed(1)} mmol/L`, color }],
        advice: '校正钠正常约 135–145 mmol/L；校正后仍低提示真性低钠血症。',
      };
    },
  },
  {
    id: 'osmolarity',
    name: '血清渗透压',
    category: '电解质与代谢',
    desc: '估算血浆有效渗透压，辅助高渗/低渗状态判断。',
    source: '渗透压 = 2×Na⁺ + 葡萄糖 + 尿素氮',
    inputs: [
      { key: 'na', label: '血钠', unit: 'mmol/L', placeholder: '140' },
      { key: 'glu', label: '血糖', unit: 'mmol/L', placeholder: '5.5' },
      { key: 'bun', label: '尿素氮', unit: 'mmol/L', placeholder: '5' },
    ],
    calc: (v) => {
      const osm = 2 * num(v.na) + num(v.glu) + num(v.bun);
      let color = GREEN;
      if (osm > 295) color = RED;
      else if (osm < 275) color = AMBER;
      return {
        results: [{ label: '血清渗透压', value: `${r(osm, 1).toFixed(1)} mOsm/kg`, color }],
        advice: '正常约 275–295 mOsm/kg；显著升高提示高渗状态（如高血糖高渗、高钠）。',
      };
    },
  },
  {
    id: 'insulin-dose',
    name: '胰岛素日剂量估算',
    category: '电解质与代谢',
    desc: '按体重估算胰岛素起始日总剂量。',
    source: '起始 0.4–1.0 U/kg/天（成人常用）',
    inputs: [
      { key: 'w', label: '体重', unit: 'kg', placeholder: '60' },
      { key: 'f', label: '剂量系数', options: [{ label: '0.4（谨慎起始）', value: '0.4' }, { label: '0.5（常规）', value: '0.5' }, { label: '0.6', value: '0.6' }, { label: '0.8', value: '0.8' }, { label: '1.0', value: '1.0' }] },
    ],
    calc: (v) => {
      const total = num(v.w) * num(v.f);
      const basal = total * 0.5, bolus = total * 0.5;
      return {
        results: [
          { label: '日总剂量', value: `${r(total, 1).toFixed(1)} U`, color: BLUE },
          { label: '基础量（约 50%）', value: `${r(basal, 1).toFixed(1)} U`, color: GREEN },
          { label: '餐时量（约 50%）', value: `${r(bolus, 1).toFixed(1)} U`, color: GREEN },
        ],
        advice: '仅为起始估算，须由内分泌科医师根据血糖监测个体化调整，避免低血糖。',
      };
    },
  },
  {
    id: 'anc',
    name: '中性粒细胞绝对计数（ANC）',
    category: '电解质与代谢',
    desc: '由白细胞与中性粒百分比计算 ANC，评估粒缺与感染风险。',
    source: 'ANC = WBC × 中性粒细胞百分比',
    inputs: [
      { key: 'wbc', label: '白细胞', unit: '×10⁹/L', placeholder: '5.0' },
      { key: 'neu', label: '中性粒百分比', unit: '%', placeholder: '60' },
    ],
    calc: (v) => {
      const anc = num(v.wbc) * (num(v.neu) / 100) * 1000; // 细胞/μL
      let level = '正常', color = GREEN, advice = '中性粒细胞计数正常。';
      if (anc < 1500) { level = '中性粒细胞减少'; color = AMBER; advice = '轻度粒缺，注意预防感染。'; }
      if (anc < 1000) { level = '中度粒缺'; color = RED; advice = '感染风险升高，需加强防护并监测。'; }
      if (anc < 500) { level = '重度粒缺'; color = RED; advice = '重度粒缺，感染风险极高，需紧急就医并严格防护。'; }
      return {
        results: [{ label: 'ANC', value: `${Math.round(anc)} /μL`, color }],
        level,
        levelColor: color,
        advice,
      };
    },
  },

  // ── 补液与生活 ──────────────────────────────────────────────
  {
    id: 'maintenance-fluid',
    name: '维持补液量（4-2-1 法则）',
    category: '补液与生活',
    desc: '按体重估算每小时与每日维持输液量。',
    source: '4-2-1 法则',
    inputs: [
      { key: 'w', label: '体重', unit: 'kg', placeholder: '60' },
    ],
    calc: (v) => {
      const wt = num(v.w);
      const perH = 4 * Math.min(10, wt) + 2 * Math.min(10, Math.max(0, wt - 10)) + 1 * Math.max(0, wt - 20);
      return {
        results: [
          { label: '每小时维持量', value: `${r(perH, 1).toFixed(1)} mL/h`, color: BLUE },
          { label: '每日维持量', value: `${Math.round(perH * 24)} mL/天`, color: GREEN },
        ],
        advice: '为常规维持估算，发热、腹泻、烧伤、心肾功能不全等需个体化调整。',
      };
    },
  },
  {
    id: 'dehydration-fluid',
    name: '脱水补液量估算',
    category: '补液与生活',
    desc: '按体重与脱水程度估算需补充液体量。',
    source: '脱水程度 × 体重（临床估算）',
    inputs: [
      { key: 'w', label: '体重', unit: 'kg', placeholder: '60' },
      { key: 'deg', label: '脱水程度', options: [{ label: '轻度（约 3%）', value: '0.03' }, { label: '中度（约 6%）', value: '0.06' }, { label: '重度（约 9%）', value: '0.09' }] },
    ],
    calc: (v) => {
      const vol = num(v.w) * num(v.deg) * 1000;
      let color = GREEN;
      if (num(v.deg) >= 0.06) color = AMBER;
      if (num(v.deg) >= 0.09) color = RED;
      return {
        results: [{ label: '估算补液量', value: `${Math.round(vol)} mL`, color }],
        advice: '重度脱水需尽快就医静脉补液；估算量应分次补充并动态评估。',
      };
    },
  },
  {
    id: 'alcohol-unit',
    name: '酒精摄入量换算',
    category: '补液与生活',
    desc: '由饮酒容量与酒精度计算纯酒精克数与标准单位。',
    source: '纯酒精 = 容量 × 酒精度 × 0.789 g/mL',
    inputs: [
      { key: 'vol', label: '饮酒容量', unit: 'mL', placeholder: '500' },
      { key: 'abv', label: '酒精度', unit: '% vol', placeholder: '4' },
    ],
    calc: (v) => {
      const grams = num(v.vol) * (num(v.abv) / 100) * 0.789;
      const units = grams / 10;
      let color = GREEN;
      if (grams >= 40) color = AMBER;
      return {
        results: [
          { label: '纯酒精', value: `${r(grams, 1).toFixed(1)} g`, color: BLUE },
          { label: '标准单位', value: `${r(units, 1).toFixed(1)} 单位`, color },
        ],
        advice: '1 个标准单位约 10 g 纯酒精；建议男性每日 ≤2 单位、女性 ≤1 单位，并避免空腹与服药期间饮酒。',
      };
    },
  },
];
