// 预诊分诊：依据 AI 诊断结果生成分诊等级、科室、医院层级、医师类型与互联网医院建议
// 说明：本模块只做规则化就诊指引，不接入医院排班/号源数据，不输出具体医院名单与医生姓名

import type { DiagnosisResult } from './diagnose';
import type { Disease } from '@/data/mockDiseases';

export type TriageLevel = 'emergency' | 'urgent' | 'soon' | 'routine' | 'observe';
export type InternetFit = 'suitable' | 'limited' | 'unsuitable';

export interface TriageLevelMeta {
  label: string;
  timeframe: string;
  short: string;
  badge: string;
  box: string;
  border: string;
  icon: string;
  bar: string;
}

export const triageLevelMeta: Record<TriageLevel, TriageLevelMeta> = {
  emergency: {
    label: '急诊',
    timeframe: '立即就诊（急诊或拨打 120）',
    short: '立即急诊',
    badge: 'bg-warning text-white',
    box: 'bg-warning/10 border-warning/40',
    border: 'border-warning',
    icon: 'text-warning',
    bar: 'from-warning to-caution',
  },
  urgent: {
    label: '尽快就诊',
    timeframe: '24 小时内',
    short: '24 小时内就诊',
    badge: 'bg-caution text-white',
    box: 'bg-caution/soft border-caution/40',
    border: 'border-caution',
    icon: 'text-caution',
    bar: 'from-caution to-warning',
  },
  soon: {
    label: '近期就诊',
    timeframe: '3 日内',
    short: '3 日内就诊',
    badge: 'bg-primary text-white',
    box: 'bg-primary/5 border-primary/30',
    border: 'border-primary',
    icon: 'text-primary',
    bar: 'from-primary to-accent',
  },
  routine: {
    label: '择期就诊',
    timeframe: '7 日内',
    short: '7 日内就诊',
    badge: 'bg-info text-white',
    box: 'bg-info/soft border-info/40',
    border: 'border-info',
    icon: 'text-info',
    bar: 'from-info to-accent',
  },
  observe: {
    label: '居家观察',
    timeframe: '暂无需就诊',
    short: '暂无需就诊',
    badge: 'bg-neutral-500 text-white',
    box: 'bg-neutral-50 border-neutral-200',
    border: 'border-neutral-300',
    icon: 'text-neutral-500',
    bar: 'from-neutral-400 to-neutral-300',
  },
};

export interface DepartmentAdvice {
  primary: string;
  alternatives: string[];
  reason: string;
  registration: string;
  note: string;
}

export interface HospitalAdvice {
  tier: string;
  detail: string;
  examples: string[];
  note: string;
}

export interface DoctorAdvice {
  type: string;
  detail: string;
  tips: string[];
}

export interface InternetOption {
  name: string;
  desc: string;
  fit: 'recommended' | 'optional' | 'not-suitable';
}

export interface InternetAdvice {
  fit: InternetFit;
  title: string;
  summary: string;
  suitedFor: string[];
  notSuitedFor: string[];
  options: InternetOption[];
}

export interface TriagePlan {
  level: TriageLevel;
  summary: string;
  visitMode: string;
  reasons: string[];
  department: DepartmentAdvice;
  hospital: HospitalAdvice;
  doctor: DoctorAdvice;
  internet: InternetAdvice;
  preparation: string[];
  redFlags: string[];
  mapQuery: string;
}

interface DepartmentRule {
  primary: string;
  alternatives: string[];
  reason: string;
  registration: string;
  note: string;
}

const departmentByCategory: Record<string, DepartmentRule> = {
  呼吸系统: {
    primary: '呼吸内科',
    alternatives: ['全科医学科', '感染科'],
    reason: '咳嗽、咳痰、咽痛、发热、气促等呼吸道表现以呼吸内科为主要接诊科室。',
    registration: '呼吸内科 · 普通门诊',
    note: '伴呼吸困难、咯血或血氧下降时直接走急诊，不必等门诊号。',
  },
  消化系统: {
    primary: '消化内科',
    alternatives: ['普通外科', '全科医学科'],
    reason: '腹痛、腹胀、反酸、恶心、腹泻、便秘等消化道症状首选消化内科。',
    registration: '消化内科 · 普通门诊',
    note: '剧烈腹痛不缓解、呕血、黑便需急诊外科或消化内科急诊评估。',
  },
  心血管系统: {
    primary: '心血管内科',
    alternatives: ['急诊科', '心脏大血管外科'],
    reason: '心悸、胸闷、胸痛、血压异常等循环系统症状归属心血管内科。',
    registration: '心血管内科 · 普通门诊',
    note: '持续胸痛、冷汗、晕厥请立即拨打 120，前往胸痛中心。',
  },
  心血管: {
    primary: '心血管内科',
    alternatives: ['急诊科'],
    reason: '心悸、胸闷、血压异常等症状归属心血管内科。',
    registration: '心血管内科 · 普通门诊',
    note: '持续胸痛、冷汗、晕厥请立即拨打 120。',
  },
  神经系统: {
    primary: '神经内科',
    alternatives: ['神经外科', '疼痛科'],
    reason: '头痛、头晕、肢体麻木、睡眠障碍等神经系统表现归属神经内科。',
    registration: '神经内科 · 普通门诊',
    note: '突发偏瘫、言语不清、剧烈头痛需立即急诊（卒中中心）。',
  },
  神经精神系统: {
    primary: '神经内科',
    alternatives: ['精神心理科', '疼痛科'],
    reason: '头痛、头晕、麻木、睡眠与情绪相关问题需神经内科与精神心理科协同评估。',
    registration: '神经内科 · 普通门诊',
    note: '突发意识改变、抽搐、肢体无力请立即急诊。',
  },
  精神心理: {
    primary: '精神心理科',
    alternatives: ['临床心理科', '心身医学科'],
    reason: '焦虑、抑郁、失眠、情绪低落等表现由精神心理科评估更合适。',
    registration: '精神心理科 · 普通门诊',
    note: '出现自伤、自杀念头或行为时，请立即联系心理援助热线或前往急诊。',
  },
  皮肤科: {
    primary: '皮肤科',
    alternatives: ['变态反应科', '全科医学科'],
    reason: '皮疹、瘙痒、脱屑、色素改变等皮肤问题首选皮肤科。',
    registration: '皮肤科 · 普通门诊',
    note: '皮疹伴呼吸困难、面唇肿胀提示严重过敏，需立即急诊。',
  },
  泌尿系统: {
    primary: '泌尿外科',
    alternatives: ['肾内科', '妇科'],
    reason: '尿频、尿急、尿痛、血尿、结石等多归泌尿外科；水肿、泡沫尿则偏肾内科。',
    registration: '泌尿外科 · 普通门诊',
    note: '无尿、血尿伴高热寒战、剧烈腰腹痛需急诊。',
  },
  骨科: {
    primary: '骨科',
    alternatives: ['运动医学科', '康复医学科'],
    reason: '骨关节疼痛、外伤、活动受限等表现归属骨科。',
    registration: '骨科 · 普通门诊',
    note: '外伤后肢体畸形、无法负重、剧痛肿胀需急诊骨科。',
  },
  骨骼肌肉: {
    primary: '骨科',
    alternatives: ['风湿免疫科', '康复医学科'],
    reason: '肌肉骨骼疼痛、关节活动受限归属骨科，长期多关节痛可考虑风湿免疫科。',
    registration: '骨科 · 普通门诊',
    note: '外伤后畸形、无法活动需急诊。',
  },
  五官科: {
    primary: '耳鼻喉科',
    alternatives: ['眼科', '口腔科'],
    reason: '耳、鼻、咽喉症状以耳鼻喉科为主；眼、口腔问题对应专科。',
    registration: '耳鼻喉科 · 普通门诊',
    note: '视力骤降、异物穿入眼球、吞咽困难伴流涎需急诊。',
  },
  妇科: {
    primary: '妇科',
    alternatives: ['妇科内分泌门诊', '泌尿外科'],
    reason: '月经异常、下腹痛、异常出血、白带异常归属妇科。',
    registration: '妇科 · 普通门诊',
    note: '剧烈下腹痛伴晕厥、大量阴道出血需立即急诊。',
  },
  内分泌代谢: {
    primary: '内分泌科',
    alternatives: ['代谢病门诊', '全科医学科'],
    reason: '血糖、甲状腺、血脂、尿酸等代谢问题归属内分泌科。',
    registration: '内分泌科 · 普通门诊',
    note: '明显口渴多尿伴呕吐、意识改变需急诊排查酮症。',
  },
  内分泌系统: {
    primary: '内分泌科',
    alternatives: ['全科医学科'],
    reason: '激素与代谢相关问题归属内分泌科。',
    registration: '内分泌科 · 普通门诊',
    note: '出现意识改变、严重脱水请急诊。',
  },
  血液系统: {
    primary: '血液科',
    alternatives: ['内科', '全科医学科'],
    reason: '贫血、出血倾向、淋巴结肿大等归属血液科。',
    registration: '血液科 · 普通门诊',
    note: '不明原因大出血、持续高热伴出血倾向需急诊。',
  },
};

const bodyPartDepartment: Record<string, { primary: string; alternatives: string[] }> = {
  eye: { primary: '眼科', alternatives: ['眼科（眼底病/眼表门诊）'] },
  ear: { primary: '耳鼻喉科', alternatives: ['耳鼻喉科（耳科门诊）'] },
  mouth: { primary: '口腔科', alternatives: ['口腔内科', '口腔颌面外科'] },
  throat: { primary: '耳鼻喉科', alternatives: ['呼吸内科'] },
};

const defaultDepartment: DepartmentRule = {
  primary: '全科医学科',
  alternatives: ['内科', '普通内科门诊'],
  reason: '症状跨系统、暂不明确归属时，先由全科医学科完成初筛与转诊。',
  registration: '全科医学科 · 普通门诊',
  note: '若首诊医生判断需要专科处理，会给出转诊建议。',
};

function resolveDepartment(top?: Disease): DepartmentAdvice {
  if (!top) return defaultDepartment;
  const base = departmentByCategory[top.category] || defaultDepartment;
  const override = top.bodyParts.map((id) => bodyPartDepartment[id]).find(Boolean);
  if (override) {
    return {
      ...base,
      primary: override.primary,
      alternatives: Array.from(new Set([...override.alternatives, ...base.alternatives])).slice(0, 3),
      reason: `${base.reason}本次症状部位位于${top.name ? '所述区域' : '该部位'}，挂号优先选择${override.primary}。`,
    };
  }
  return base;
}

const urgencyLabel: Record<Disease['urgency'], string> = {
  low: '低',
  medium: '中',
  high: '高',
};

const assessmentLabel: Record<DiagnosisResult['assessment'], string> = {
  warning: '建议尽快就医',
  attention: '需要关注',
  good: '目前状况良好',
};

const severityLabel: Record<string, string> = {
  mild: '轻微 · 可忍受',
  moderate: '中等 · 影响活动',
  severe: '严重 · 难以忍受',
};

const durationLabel: Record<string, string> = {
  acute: '突发（< 24 小时）',
  days: '几天内（1-7 天）',
  weeks: '数周（1-4 周）',
  months: '数月（> 1 个月）',
  chronic: '长期（> 6 个月）',
};

function buildLevel(result: DiagnosisResult): TriageLevel {
  const top = result.diseases[0];
  const sev = result.input.severity;
  const dur = result.input.duration;
  const highRiskCount = result.diseases
    .slice(0, 3)
    .filter((d) => d.disease.urgency === 'high' && d.probability >= 20).length;

  let level: TriageLevel;
  if (result.assessment === 'warning') {
    level = sev === 'severe' && (highRiskCount > 0 || top?.disease.urgency === 'high') ? 'emergency' : 'urgent';
  } else if (result.assessment === 'attention') {
    if (sev === 'severe') level = 'urgent';
    else if (sev === 'moderate' || (top?.probability ?? 0) >= 60) level = 'soon';
    else level = 'routine';
  } else {
    level = 'observe';
  }

  // 病程超过 1 个月：即使症状轻也建议建立专科/慢病随访
  if ((dur === 'months' || dur === 'chronic') && level === 'observe') level = 'routine';
  return level;
}

const levelSummary: Record<TriageLevel, string> = {
  emergency: '当前症状与可能疾病方向提示需要立即急诊评估，请勿自行用药或在家继续等待观察。',
  urgent: '建议 24 小时内完成线下就诊，明确诊断并开始治疗；症状加重随时转急诊。',
  soon: '建议 3 日内预约专科门诊并完成必要检查，首诊以线下为准。',
  routine: '可择期 7 日内就诊，也可先通过互联网医院咨询；症状变化时提前就诊。',
  observe: '目前以居家观察为主，暂不需要立即就医；出现红旗信号或症状持续加重时再就诊。',
};

const visitMode: Record<TriageLevel, string> = {
  emergency: '线下急诊（不要使用线上问诊替代）',
  urgent: '线下门诊或急诊，24 小时内完成',
  soon: '线下专科门诊为主，线上可用于咨询与报告解读',
  routine: '线下普通门诊，或先线上咨询再决定',
  observe: '居家观察，线上咨询为可选补充',
};

function buildReasons(result: DiagnosisResult): string[] {
  const top = result.diseases[0];
  const reasons = [
    `AI 综合评估：${assessmentLabel[result.assessment]}`,
    `症状程度：${severityLabel[result.input.severity] || result.input.severity}`,
    `病程：${durationLabel[result.input.duration] || result.input.duration}`,
  ];
  if (top) {
    reasons.push(`最可能方向：${top.disease.name}（匹配度 ${top.probability}%，疾病紧急度${urgencyLabel[top.disease.urgency]}）`);
  }
  const highRisk = result.diseases.slice(0, 3).filter((d) => d.disease.urgency === 'high');
  if (highRisk.length > 0) {
    reasons.push(`前 3 位可能方向中有 ${highRisk.length} 项属于高紧急度疾病，需要优先排除`);
  }
  if (result.input.duration === 'months' || result.input.duration === 'chronic') {
    reasons.push('病程已超过 1 个月，建议按慢病/专科随访方式管理，而不是反复自行用药');
  }
  return reasons;
}

function buildHospital(level: TriageLevel): HospitalAdvice {
  switch (level) {
    case 'emergency':
      return {
        tier: '就近急诊（二级及以上医院）',
        detail: '优先选择距离最近、具备急诊与抢救能力的医院，不要为追求大医院而长途转运。',
        examples: ['二级及以上综合医院急诊科', '胸痛中心 / 卒中中心 / 创伤中心', '120 急救转运'],
        note: '意识不清、持续胸痛、呼吸困难时不要自行驾车，直接拨打 120。',
      };
    case 'urgent':
      return {
        tier: '三级甲等综合医院或对应专科三甲',
        detail: '24 小时内完成面诊；夜间或节假日直接走急诊通道，不必等普通门诊。',
        examples: ['当地三级甲等综合医院', '医学院校附属医院', '对应专科三甲医院'],
        note: '若当日号源已满，可先到急诊评估，由急诊医师判断是否需要留观或转诊。',
      };
    case 'soon':
      return {
        tier: '三级医院专科门诊 / 二级甲等综合医院',
        detail: '3 日内预约；需要影像、内镜或特殊检验时优先选择设备齐全的三级医院。',
        examples: ['三级综合医院专科门诊', '二级甲等综合医院', '专科医院对应科室'],
        note: '检查项目多时，尽量选择同一家医院完成，便于结果互认与复诊。',
      };
    case 'routine':
      return {
        tier: '二级医院或社区卫生服务中心',
        detail: '常见病、轻症就近就诊即可，避免大医院排队；需要进一步检查时由医生转诊。',
        examples: ['社区卫生服务中心', '二级综合医院', '就近专科门诊'],
        note: '初诊不必追求专家号；如需进一步检查，基层医生可开具转诊单。',
      };
    default:
      return {
        tier: '暂不需要；需要时首选社区或线上',
        detail: '以居家观察为主。若症状持续超过预期或出现红旗信号，再前往医院。',
        examples: ['社区卫生服务中心', '互联网医院（轻症咨询）'],
        note: '居家期间保持记录症状与体温，便于就诊时向医生说明。',
      };
  }
}

function buildDoctor(level: TriageLevel, dept: DepartmentAdvice, isChronic: boolean): DoctorAdvice {
  switch (level) {
    case 'emergency':
      return {
        type: '急诊科值班医师（无需专家号）',
        detail: '直接到急诊分诊台，由急诊医师评估并决定是否需要专科会诊，不要排队等普通门诊。',
        tips: ['向分诊护士说明最难受的症状与起病时间', '携带身份证、医保卡与在服药物清单', '意识不清或胸痛时由家属陪同并呼叫 120'],
      };
    case 'urgent':
      return {
        type: '专科主治医师及以上（普通专科门诊）',
        detail: '首次就诊挂普通专科号即可，不必强求专家号；反复发作或久治不愈再考虑副主任/主任医师。',
        tips: ['优先预约 24 小时内的号源', '带上既往检查报告，避免重复检查', '就诊前记录症状变化与用药情况'],
      };
    case 'soon':
      return {
        type: isChronic ? '专科慢病门诊（主治/副主任医师）' : '专科门诊（主治/副主任医师）',
        detail: isChronic
          ? '慢病管理以固定专科、固定医生随访更有效，便于长期调整方案。'
          : '3 日内预约专科门诊，首次就诊普通号即可；检查结果异常时按医生安排复诊。',
        tips: ['可在互联网医院先做报告解读，但首次诊断需线下', '如需空腹检查，提前确认注意事项', '保留本次检查报告，复诊时对比'],
      };
    case 'routine':
      return {
        type: '普通专科门诊或全科医学科',
        detail: '常见病首诊挂普通号即可；复诊、开药可就近社区卫生服务中心。',
        tips: ['避开周一上午等高峰时段', '初诊不建议直接挂专家号', '需要长期用药时询问慢病开药与随访安排'],
      };
    default:
      return {
        type: '暂不需要；如需咨询可选全科或互联网医院',
        detail: '当前以居家观察为主，症状变化再就诊；线上咨询适合解答疑问，不适合替代面诊。',
        tips: ['每天记录症状程度与体温', '不要自行叠加多种药物', '出现红旗信号立即就医'],
      };
  }
}

function buildInternet(level: TriageLevel, isChronic: boolean, dept: DepartmentAdvice): InternetAdvice {
  const fit: InternetFit = level === 'emergency' || level === 'urgent' ? 'unsuitable' : level === 'soon' ? 'limited' : 'suitable';

  const title =
    fit === 'unsuitable' ? '本次不建议以线上问诊替代线下就诊' : fit === 'limited' ? '线上可作补充，不能替代首诊' : '适合线上咨询或复诊';

  const summary =
    fit === 'unsuitable'
      ? '当前分诊等级需要线下急诊或 24 小时内面诊，互联网医院无法完成查体、化验与急救处置。'
      : fit === 'limited'
        ? '线上可用于报告解读、用药咨询与预约挂号；明确诊断和必要检查仍需线下完成。'
        : isChronic
          ? '慢病复诊、续方与随访适合在互联网医院完成；首次诊断或症状明显变化时仍需线下。'
          : '轻症咨询、复诊续方、报告解读适合线上完成；出现红旗信号请立即线下就医。';

  return {
    fit,
    title,
    summary,
    suitedFor: [
      '已有明确诊断的复诊与续方',
      '慢病随访、调药与用药咨询',
      '检查/检验报告解读',
      '皮肤轻症图片咨询、心理随访',
      '预约挂号、排队与报告查询',
    ],
    notSuitedFor: [
      '急诊、意识改变、胸痛、呼吸困难等急危重症',
      '需要查体、影像、化验才能判断的首次诊断',
      '儿童急症、孕产妇急症、外伤出血',
      '需要输液、清创、复位等操作的情况',
    ],
    options: [
      {
        name: '就诊医院的互联网医院',
        desc: '多数三甲医院已开通本院互联网医院，可在线复诊、开方续药、查看报告，部分地区支持医保结算。',
        fit: fit === 'suitable' ? 'recommended' : 'not-suitable',
      },
      {
        name: '区域健康服务平台 / 政务健康 App',
        desc: '统一预约挂号、报告查询与线上咨询入口，各地名称不同（如「健康XX」），以当地卫健委公布为准。',
        fit: 'optional',
      },
      {
        name: '第三方互联网医院平台（微医、平安健康、京东健康、好大夫在线等）',
        desc: '图文/视频问诊与专家咨询，适合获取第二意见；就诊前核验平台资质与医生执业信息。',
        fit: fit === 'unsuitable' ? 'not-suitable' : 'optional',
      },
      {
        name: '线上续方与药品配送',
        desc: '仅适用于已有明确诊断和处方的慢病续方，不可替代首诊，也不适用于急症用药。',
        fit: isChronic && (level === 'routine' || level === 'observe') ? 'recommended' : 'not-suitable',
      },
    ],
  };
}

function buildPreparation(result: DiagnosisResult, level: TriageLevel, dept: DepartmentAdvice): string[] {
  const items = [
    '身份证、医保卡或电子医保凭证',
    '既往病历、检查/检验报告、影像资料（按时间顺序整理）',
    '正在服用的药物清单：药名、剂量、频次、已服用天数',
    '症状记录：起病时间、变化过程、体温与用药时间点',
  ];

  const exams = result.diseases[0]?.disease?.treatment?.examinations || [];
  if (exams.some((e) => e.includes('血') || e.includes('超声') || e.includes('CT') || e.includes('生化'))) {
    items.push('部分检查需空腹：抽血、腹部超声建议就诊前 8 小时禁食，可少量饮水（以医院要求为准）');
  }

  if (dept.primary === '眼科') items.push('眼科就诊：提前取下隐形眼镜，携带既往验光与眼底资料');
  if (dept.primary === '妇科') items.push('妇科就诊：非急诊尽量避开月经期，就诊前 24 小时避免阴道用药');
  if (dept.primary === '精神心理科') items.push('精神心理科：可提前整理情绪与睡眠记录，家属陪同更佳');
  if (level === 'emergency') items.push('急诊就诊：直接到分诊台说明最难受的症状与起病时间，不要排队等普通门诊');
  else items.push('提前通过医院公众号/App 或 114 预约挂号，按预约时段提前 30 分钟到院');

  return items;
}

function buildRedFlags(result: DiagnosisResult, top?: Disease): string[] {
  const flags = new Set<string>([
    '意识丧失、抽搐、呼吸困难、大出血、剧烈胸痛 —— 立即拨打 120',
  ]);

  const bp = new Set(top?.bodyParts || []);
  if (bp.has('chest')) flags.add('持续胸痛、胸闷压榨感，伴冷汗或放射至左臂/下颌 —— 立即 120');
  if (bp.has('head')) flags.add('突发剧烈头痛、言语不清、口角歪斜、单侧肢体无力 —— 立即急诊');
  if (bp.has('stomach')) flags.add('剧烈腹痛不缓解、呕血、黑便、持续呕吐无法进食 —— 急诊');
  if (bp.has('throat')) flags.add('咽喉肿痛伴呼吸困难、吞咽流涎、无法开口 —— 立即急诊');
  if (bp.has('skin')) flags.add('皮疹迅速蔓延并伴呼吸困难、面唇肿胀、头晕 —— 立即 120');
  if (bp.has('genital')) flags.add('无尿、血尿伴高热寒战、剧烈腰腹痛 —— 急诊');
  if (bp.has('eye')) flags.add('视力突然下降、眼痛伴头痛呕吐、异物穿入 —— 急诊眼科');
  if (bp.has('limbs') || bp.has('back')) flags.add('外伤后肢体畸形、无法负重、剧痛肿胀 —— 急诊骨科');

  if (result.input.companionIds.includes('fever')) {
    flags.add('高热 ≥39.5℃ 持续不退、寒战或意识改变 —— 急诊');
  }
  if (top?.whenToSeeDoctor) flags.add(top.whenToSeeDoctor);

  return Array.from(flags).slice(0, 6);
}

export function buildTriage(result: DiagnosisResult): TriagePlan {
  const level = buildLevel(result);
  const top = result.diseases[0]?.disease;
  const isChronic = result.input.duration === 'months' || result.input.duration === 'chronic';

  let department = resolveDepartment(top);
  if (level === 'emergency') {
    department = {
      primary: '急诊科',
      alternatives: [department.primary, ...department.alternatives].slice(0, 3),
      reason: `当前分诊等级为急诊：先由急诊科医师评估与处置，必要时请${department.primary}会诊。${department.reason}`,
      registration: '急诊科 · 急诊分诊（无需预约）',
      note: department.note,
    };
  }

  return {
    level,
    summary: levelSummary[level],
    visitMode: visitMode[level],
    reasons: buildReasons(result),
    department,
    hospital: buildHospital(level),
    doctor: buildDoctor(level, department, isChronic),
    internet: buildInternet(level, isChronic, department),
    preparation: buildPreparation(result, level, department),
    redFlags: buildRedFlags(result, top),
    mapQuery: level === 'emergency' ? '急诊 医院' : `${department.primary} 医院`,
  };
}

export function mapSearchUrl(query: string): string {
  return `https://map.baidu.com/search/${encodeURIComponent(query)}`;
}