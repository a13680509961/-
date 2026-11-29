// 健康工具计算函数库
// 采用公开、通用、可解释的医学计算公式与分级标准，结果仅供健康参考。

export interface BmiResult {
  bmi: number;
  category: string;
  color: string;
  advice: string;
}

// 中国成人 BMI 分级
export function calcBmi(heightCm: number, weightKg: number): BmiResult {
  const h = heightCm / 100;
  const bmi = weightKg / (h * h);
  let category = '正常';
  let color = '#0D7C66';
  let advice = '体重处于健康范围，继续保持均衡饮食与规律运动。';
  if (bmi < 18.5) {
    category = '偏瘦';
    color = '#60A5FA';
    advice = '体重偏低，注意补充营养与优质蛋白，必要时排查消瘦原因。';
  } else if (bmi < 24) {
    category = '正常';
    color = '#0D7C66';
  } else if (bmi < 28) {
    category = '超重';
    color = '#F59E0B';
    advice = '体重超标，建议控制饮食、增加运动，预防代谢疾病。';
  } else {
    category = '肥胖';
    color = '#E76F51';
    advice = '已达到肥胖标准，建议在医生或营养师指导下科学减重。';
  }
  return { bmi: Math.round(bmi * 10) / 10, category, color, advice };
}

// 理想体重（Broca 改良法）与目标体重区间（按 BMI 18.5–23.9 反推）
export function idealWeight(heightCm: number, sex: 'male' | 'female') {
  const broca = sex === 'male' ? heightCm - 105 : heightCm - 107.5;
  const h = heightCm / 100;
  const low = Math.round(18.5 * h * h * 10) / 10;
  const high = Math.round(23.9 * h * h * 10) / 10;
  return { broca: Math.round(broca * 10) / 10, range: [low, high] as [number, number] };
}

export interface WhrResult {
  whr: number;
  central: boolean;
  advice: string;
}

// 腰臀比（腹型肥胖判定）
export function calcWhr(waistCm: number, hipCm: number, sex: 'male' | 'female'): WhrResult {
  const whr = waistCm / hipCm;
  const cutoff = sex === 'male' ? 0.9 : 0.85;
  const central = whr >= cutoff;
  return {
    whr: Math.round(whr * 100) / 100,
    central,
    advice: central
      ? '提示腹型肥胖，与代谢疾病风险密切相关，建议减重并控制腰围。'
      : '腰臀比在正常范围，继续保持。',
  };
}

// 基础代谢率（Mifflin-St Jeor 公式），单位 kcal/天
export function calcBmr(sex: 'male' | 'female', weightKg: number, heightCm: number, age: number): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return Math.round(sex === 'male' ? base + 5 : base - 161);
}

export const activityFactors = [
  { label: '久坐（几乎不运动）', value: 1.2 },
  { label: '轻度活动（每周 1-3 次）', value: 1.375 },
  { label: '中度活动（每周 3-5 次）', value: 1.55 },
  { label: '高度活动（每周 6-7 次）', value: 1.725 },
  { label: '极高活动（体力劳动/训练）', value: 1.9 },
];

// 每日热量需求，goal：maintain/减重/增重（±15%）
export function dailyCalories(bmr: number, factor: number, goal: 'maintain' | 'lose' | 'gain') {
  const tdee = bmr * factor;
  const adjust = goal === 'lose' ? -400 : goal === 'gain' ? 300 : 0;
  return { tdee: Math.round(tdee), target: Math.round(tdee + adjust), goal };
}

// 体脂率（BMI 法估算，Deurenberg），单位 %
export function estimateBodyFat(bmi: number, age: number, sex: 'male' | 'female'): number {
  const bf = 1.2 * bmi + 0.23 * age - (sex === 'male' ? 16.2 : 5.4);
  return Math.round(Math.max(bf, 3) * 10) / 10;
}

export interface HeartRateResult {
  max: number;
  zones: { name: string; range: [number, number]; desc: string }[];
}

// 运动心率区间（卡氏公式，静息心率默认 70）
export function heartRateZones(age: number, resting = 70): HeartRateResult {
  const max = 220 - age;
  const reserve = max - resting;
  const zone = (lo: number, hi: number): [number, number] => [
    Math.round(reserve * lo + resting),
    Math.round(reserve * hi + resting),
  ];
  return {
    max,
    zones: [
      { name: '燃脂区间', range: zone(0.5, 0.6), desc: '低强度，适合热身与脂肪供能' },
      { name: '有氧区间', range: zone(0.6, 0.7), desc: '中等强度，提升心肺耐力' },
      { name: '高强度区间', range: zone(0.7, 0.85), desc: '较高强度，提升运动能力' },
    ],
  };
}

export interface PregnancyResult {
  edd: string;
  weeks: number;
  days: number;
  trimester: string;
  advice: string;
}

// 孕周与预产期（按末次月经 LMP 首日 + 280 天）
export function calcPregnancy(lmp: Date, today = new Date()): PregnancyResult {
  const edd = new Date(lmp.getTime() + 280 * 24 * 3600 * 1000);
  const diff = Math.floor((today.getTime() - lmp.getTime()) / (24 * 3600 * 1000));
  const totalDays = Math.max(diff, 0);
  const weeks = Math.floor(totalDays / 7);
  const days = totalDays % 7;
  let trimester = '早孕期（0-13 周）';
  if (weeks >= 14 && weeks < 28) trimester = '中孕期（14-27 周）';
  else if (weeks >= 28) trimester = '晚孕期（28 周及以上）';
  return {
    edd: `${edd.getFullYear()}-${String(edd.getMonth() + 1).padStart(2, '0')}-${String(edd.getDate()).padStart(2, '0')}`,
    weeks,
    days,
    trimester,
    advice: '孕周按末次月经估算，个体差异较大，请以产科超声校正为准，并按时产检。',
  };
}

export interface CvdRiskResult {
  level: string;
  color: string;
  count: number;
  advice: string;
  factors: string[];
}

// 心血管疾病风险因素自评（危险因素计数，规则化分层，不给出精确概率）
export function assessCvdRisk(input: {
  age: number;
  sex: 'male' | 'female';
  smoker: boolean;
  hypertension: boolean;
  diabetes: boolean;
  highLdl: boolean;
  lowHdl: boolean;
  obese: boolean;
  familyHistory: boolean;
}): CvdRiskResult {
  const factors: string[] = [];
  if (input.sex === 'male' && input.age >= 45) factors.push('男性且年龄 ≥45 岁');
  if (input.sex === 'female' && input.age >= 55) factors.push('女性且年龄 ≥55 岁（或已绝经）');
  if (input.smoker) factors.push('吸烟');
  if (input.hypertension) factors.push('高血压');
  if (input.diabetes) factors.push('糖尿病');
  if (input.highLdl) factors.push('低密度脂蛋白胆固醇升高');
  if (input.lowHdl) factors.push('高密度脂蛋白胆固醇偏低');
  if (input.obese) factors.push('超重或肥胖');
  if (input.familyHistory) factors.push('早发心血管病家族史');

  const count = factors.length;
  let level = '低风险';
  let color = '#0D7C66';
  let advice = '当前危险因素较少，继续保持健康生活方式。';
  if (count >= 2 && count <= 3) {
    level = '中风险';
    color = '#F59E0B';
    advice = '存在一定心血管危险因素，建议控制血压血脂血糖、戒烟并定期体检。';
  } else if (count >= 4) {
    level = '高风险';
    color = '#E76F51';
    advice = '危险因素较多，建议尽快到心血管内科进行系统风险评估与干预。';
  }
  return { level, color, count, advice, factors };
}
