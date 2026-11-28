// 检验检查指标知识库
// 收录常见检验/检查异常指标，每项含别名（用于文本匹配）、参考范围、升高/降低的临床意义、
// 建议就诊科室、紧急度与就医建议。内容为通用医学知识，仅供健康参考，不构成诊断。
// 紧急度：high=需尽快就医/急诊，medium=建议就诊，low=可随访观察

export interface LabFinding {
  meaning: string;
  department: string;
  urgency: 'high' | 'medium' | 'low';
  advice: string;
}

export interface LabItem {
  id: string;
  name: string;
  aliases: string[];
  category: string;
  unit: string;
  refRange: string;
  high: LabFinding;
  low?: LabFinding;
  finding?: boolean;
}

export const labCategories = [
  '全部', '血常规', '肝功能', '肾功能', '血糖与血脂', '电解质', '心肌标志物',
  '甲状腺功能', '肿瘤标志物', '尿常规', '炎症与凝血', '影像与检查发现',
];

export const labPanels: LabItem[] = [
  // ==================== 血常规 ====================
  {
    id: 'wbc', name: '白细胞计数', aliases: ['白细胞', 'wbc', '白细胞计数'],
    category: '血常规', unit: '×10⁹/L', refRange: '3.5–9.5',
    high: { meaning: '常见于细菌感染、炎症、应激、部分血液系统疾病或药物反应', department: '感染科 / 血液科', urgency: 'medium', advice: '伴发热、寒战或明显不适时尽快就医；无感染症状的持续升高需血液科评估。' },
    low: { meaning: '常见于病毒感染、药物影响、骨髓造血抑制或自身免疫病', department: '血液科 / 全科医学科', urgency: 'medium', advice: '复查血常规，若进行性下降或伴发热、乏力、反复感染，及时到血液科评估。' },
  },
  {
    id: 'rbc', name: '红细胞计数', aliases: ['红细胞', 'rbc', '红细胞计数'],
    category: '血常规', unit: '×10¹²/L', refRange: '4.3–5.8（男）/ 3.8–5.1（女）',
    high: { meaning: '见于真性红细胞增多症、长期缺氧（如慢阻肺、高原）或脱水', department: '血液科 / 呼吸内科', urgency: 'medium', advice: '持续升高建议血液科评估，排查真红；伴烟酒史或血黏滞症状需重视。' },
    low: { meaning: '与贫血相关（失血、造血原料不足、溶血或慢性病）', department: '血液科 / 全科医学科', urgency: 'medium', advice: '结合血红蛋白判断，查找贫血原因；进行性下降需及时就医。' },
  },
  {
    id: 'hb', name: '血红蛋白', aliases: ['血红蛋白', 'hb', 'hgb', '血色素'],
    category: '血常规', unit: 'g/L', refRange: '130–175（男）/ 115–150（女）',
    high: { meaning: '见于真性红细胞增多症、慢性缺氧或脱水', department: '血液科', urgency: 'medium', advice: '明显升高需血液科评估，排除真红等骨髓增殖性疾病。' },
    low: { meaning: '提示贫血，病因可为缺铁、叶酸/维生素B12缺乏、失血或慢性病', department: '血液科 / 消化内科 / 妇科', urgency: 'medium', advice: '明确贫血类型；伴黑便、月经量多或进行性乏力时尽早就医。' },
  },
  {
    id: 'plt', name: '血小板计数', aliases: ['血小板', 'plt', '血小板计数'],
    category: '血常规', unit: '×10⁹/L', refRange: '125–350',
    high: { meaning: '见于感染、炎症、缺铁或原发性血小板增多症', department: '血液科', urgency: 'medium', advice: '明显升高（>450）建议血液科评估，排查血栓风险。' },
    low: { meaning: '提示出血风险增加，可见于免疫性血小板减少、骨髓抑制或肝病', department: '血液科', urgency: 'high', advice: '明显降低（<50）伴皮肤瘀点瘀斑、牙龈出血时需尽快血液科就诊，避免磕碰。' },
  },
  {
    id: 'neut', name: '中性粒细胞', aliases: ['中性粒细胞', 'neu', '中性粒细胞绝对值'],
    category: '血常规', unit: '×10⁹/L', refRange: '1.8–6.3',
    high: { meaning: '多见于细菌感染、急性炎症、应激或某些血液病', department: '感染科 / 血液科', urgency: 'medium', advice: '伴发热、寒战提示细菌感染，需抗感染；无感染证据的显著升高需血液科评估。' },
    low: { meaning: '粒细胞减少，见于病毒感染、药物或骨髓抑制', department: '血液科', urgency: 'high', advice: '明显降低（<0.5）时感染风险高，需尽快血液科就诊，注意防护。' },
  },
  {
    id: 'lym', name: '淋巴细胞', aliases: ['淋巴细胞', 'lym', '淋巴细胞绝对值'],
    category: '血常规', unit: '×10⁹/L', refRange: '1.1–3.2',
    high: { meaning: '常见于病毒感染、传染性单核细胞增多症或淋巴增殖性疾病', department: '血液科 / 感染科', urgency: 'medium', advice: '伴发热、咽痛、淋巴结肿大建议就诊；持续显著升高需血液科排查。' },
    low: { meaning: '见于免疫抑制、应激、应用激素或某些感染', department: '全科医学科', urgency: 'low', advice: '复查观察，结合整体情况评估，必要时免疫相关检查。' },
  },
  {
    id: 'eo', name: '嗜酸性粒细胞', aliases: ['嗜酸性粒细胞', 'eos', 'eosinophil'],
    category: '血常规', unit: '×10⁹/L', refRange: '0.02–0.52',
    high: { meaning: '常见于过敏性疾病、寄生虫感染、药物过敏或某些皮肤病', department: '变态反应科 / 皮肤科', urgency: 'medium', advice: '伴皮疹、瘙痒、喘息时到变态反应科/皮肤科评估；持续升高排查寄生虫。' },
    low: { meaning: '意义有限，可见于应激或激素使用', department: '全科医学科', urgency: 'low', advice: '通常无需特殊处理，定期复查即可。' },
  },
  {
    id: 'mono', name: '单核细胞', aliases: ['单核细胞', 'mono', '单核细胞绝对值'],
    category: '血常规', unit: '×10⁹/L', refRange: '0.1–0.6',
    high: { meaning: '见于慢性感染、恢复期或某些血液系统疾病', department: '血液科', urgency: 'low', advice: '持续升高建议复查并评估，排除慢性感染与血液病。' },
    low: { meaning: '临床意义有限', department: '全科医学科', urgency: 'low', advice: '一般无需特殊处理。' },
  },

  // ==================== 肝功能 ====================
  {
    id: 'alt', name: '谷丙转氨酶', aliases: ['谷丙转氨酶', 'alt', '丙氨酸氨基转移酶'],
    category: '肝功能', unit: 'U/L', refRange: '7–40',
    high: { meaning: '提示肝细胞损伤，常见于脂肪肝、病毒性肝炎、药物性肝损伤、饮酒等', department: '消化内科 / 肝病科', urgency: 'medium', advice: '轻度升高可先调整生活方式复查；明显或持续升高需查乙肝丙肝、肝脏超声等。' },
    low: { meaning: '临床意义有限', department: '全科医学科', urgency: 'low', advice: '通常无需处理。' },
  },
  {
    id: 'ast', name: '谷草转氨酶', aliases: ['谷草转氨酶', 'ast', '天门冬氨酸氨基转移酶'],
    category: '肝功能', unit: 'U/L', refRange: '13–35',
    high: { meaning: '见于肝细胞损伤，也可来自心肌、骨骼肌损伤', department: '消化内科 / 心血管内科', urgency: 'medium', advice: '结合ALT判断；若伴胸痛、气短需排除心肌损伤。' },
    low: { meaning: '临床意义有限', department: '全科医学科', urgency: 'low', advice: '通常无需处理。' },
  },
  {
    id: 'ggt', name: 'γ-谷氨酰转移酶', aliases: ['γ-谷氨酰转移酶', 'ggt', '谷氨酰转肽酶'],
    category: '肝功能', unit: 'U/L', refRange: '7–45',
    high: { meaning: '提示胆道系统疾病、酒精性肝病、脂肪肝或药物影响', department: '消化内科 / 肝病科', urgency: 'medium', advice: '结合饮酒史与ALP判断；明显升高建议做肝胆超声。' },
    low: { meaning: '临床意义有限', department: '全科医学科', urgency: 'low', advice: '通常无需处理。' },
  },
  {
    id: 'alp', name: '碱性磷酸酶', aliases: ['碱性磷酸酶', 'alp', 'akp'],
    category: '肝功能', unit: 'U/L', refRange: '45–125',
    high: { meaning: '见于胆道梗阻、肝胆疾病，也见于骨骼疾病、妊娠', department: '消化内科 / 骨科', urgency: 'medium', advice: '结合GGT判断来源；伴骨痛、骨折需骨科评估。' },
    low: { meaning: '临床意义有限', department: '全科医学科', urgency: 'low', advice: '通常无需处理。' },
  },
  {
    id: 'tbil', name: '总胆红素', aliases: ['总胆红素', 'tbil', '胆红素'],
    category: '肝功能', unit: 'μmol/L', refRange: '5–21',
    high: { meaning: '出现黄疸，见于肝细胞损伤、胆道梗阻或溶血', department: '消化内科 / 肝病科', urgency: 'medium', advice: '伴皮肤巩膜发黄、尿色加深需尽快就医；区分直接/间接胆红素帮助定位。' },
    low: { meaning: '临床意义有限', department: '全科医学科', urgency: 'low', advice: '通常无需处理。' },
  },
  {
    id: 'dbil', name: '直接胆红素', aliases: ['直接胆红素', 'dbil', '结合胆红素'],
    category: '肝功能', unit: 'μmol/L', refRange: '0–6.8',
    high: { meaning: '升高提示胆汁排泄受阻，常见于胆道梗阻、肝内胆汁淤积', department: '消化内科 / 肝胆外科', urgency: 'medium', advice: '伴右上腹痛、发热、黄疸需尽快就医，行肝胆超声检查。' },
    low: { meaning: '临床意义有限', department: '全科医学科', urgency: 'low', advice: '通常无需处理。' },
  },
  {
    id: 'alb', name: '白蛋白', aliases: ['白蛋白', 'alb', 'albumin'],
    category: '肝功能', unit: 'g/L', refRange: '40–55',
    high: { meaning: '多见于脱水、血液浓缩', department: '全科医学科', urgency: 'low', advice: '补充水分后复查，通常无需特殊处理。' },
    low: { meaning: '见于肝功能不全、营养不良、肾病综合征或消耗性疾病', department: '消化内科 / 肾内科', urgency: 'medium', advice: '明显降低提示病情较重，需查找病因；伴水肿、泡沫尿查尿蛋白。' },
  },
  {
    id: 'tp', name: '总蛋白', aliases: ['总蛋白', 'tp', '血清总蛋白'],
    category: '肝功能', unit: 'g/L', refRange: '65–85',
    high: { meaning: '见于脱水或球蛋白升高（如慢性炎症、多发性骨髓瘤）', department: '血液科 / 全科医学科', urgency: 'low', advice: '持续升高建议做蛋白电泳，排查球蛋白异常。' },
    low: { meaning: '见于营养不良、肝病、肾病或消耗性疾病', department: '全科医学科', urgency: 'low', advice: '结合白蛋白判断，查找病因。' },
  },

  // ==================== 肾功能 ====================
  {
    id: 'crea', name: '血肌酐', aliases: ['肌酐', 'crea', 'cr', '血肌酐', 'creatinine'],
    category: '肾功能', unit: 'μmol/L', refRange: '57–97（男）/ 41–73（女）',
    high: { meaning: '提示肾功能受损，见于急/慢性肾病、脱水、药物肾损伤等', department: '肾内科', urgency: 'high', advice: '明显升高需尽快肾内科就诊，评估eGFR并查找病因；避免使用肾毒性药物。' },
    low: { meaning: '见于肌肉量减少、营养不良，意义有限', department: '全科医学科', urgency: 'low', advice: '结合营养状况评估，通常无需特殊处理。' },
  },
  {
    id: 'bun', name: '尿素氮', aliases: ['尿素氮', 'bun', 'urea', '尿素'],
    category: '肾功能', unit: 'mmol/L', refRange: '3.1–8.0',
    high: { meaning: '见于肾功能不全，也可见于高蛋白饮食、脱水、消化道出血等', department: '肾内科', urgency: 'medium', advice: '结合肌酐判断；单纯升高可能为肾前性因素，需复查。' },
    low: { meaning: '见于营养不良、肝病、妊娠', department: '全科医学科', urgency: 'low', advice: '结合营养与肝功能评估。' },
  },
  {
    id: 'ua', name: '血尿酸', aliases: ['尿酸', 'ua', '血尿酸', 'uric acid'],
    category: '肾功能', unit: 'μmol/L', refRange: '208–428（男）/ 155–357（女）',
    high: { meaning: '提示高尿酸血症，长期可致痛风、肾结石与肾损害', department: '内分泌科 / 肾内科', urgency: 'medium', advice: '控制高嘌呤饮食、限酒、多饮水；反复升高或伴关节痛需专科就诊。' },
    low: { meaning: '临床意义有限', department: '全科医学科', urgency: 'low', advice: '通常无需处理。' },
  },
  {
    id: 'cysc', name: '胱抑素C', aliases: ['胱抑素c', '胱抑素', 'cysc'],
    category: '肾功能', unit: 'mg/L', refRange: '0.51–1.09',
    high: { meaning: '早期反映肾小球滤过率下降，比肌酐更敏感', department: '肾内科', urgency: 'medium', advice: '升高提示早期肾损伤，建议肾内科评估肾功能与尿蛋白。' },
    low: { meaning: '临床意义有限', department: '全科医学科', urgency: 'low', advice: '通常无需处理。' },
  },
  {
    id: 'egfr', name: '估算肾小球滤过率', aliases: ['肾小球滤过率', 'egfr', 'gfr', '估算肾小球滤过率'],
    category: '肾功能', unit: 'ml/min/1.73m²', refRange: '≥90',
    high: { meaning: '肾功能正常', department: '肾内科', urgency: 'low', advice: '无需处理。' },
    low: { meaning: '提示肾功能下降，eGFR越低肾损伤越重（<60 为慢性肾病）', department: '肾内科', urgency: 'high', advice: '<60 需尽快肾内科就诊；<30 为重度肾损伤，需系统评估治疗。' },
  },
  {
    id: 'umalb', name: '尿微量白蛋白', aliases: ['尿微量白蛋白', '微量白蛋白', 'umalb', 'malb'],
    category: '肾功能', unit: 'mg/L 或 mg/g', refRange: '<30 mg/g',
    high: { meaning: '提示早期肾损伤，常见于糖尿病肾病、高血压肾病', department: '肾内科 / 内分泌科', urgency: 'medium', advice: '是糖尿病、高血压患者早期肾损伤的重要信号，需专科评估并复查。' },
    low: { meaning: '正常', department: '肾内科', urgency: 'low', advice: '无需处理。' },
  },

  // ==================== 血糖与血脂 ====================
  {
    id: 'glu', name: '空腹血糖', aliases: ['空腹血糖', '血糖', 'glu', 'glucose', '空腹葡萄糖'],
    category: '血糖与血脂', unit: 'mmol/L', refRange: '3.9–6.1',
    high: { meaning: '≥7.0 提示糖尿病可能，6.1–7.0 为糖尿病前期', department: '内分泌科', urgency: 'medium', advice: '空腹超标建议复查或做糖耐量试验；伴多饮多尿、体重下降需尽快就诊。' },
    low: { meaning: '提示低血糖（<3.9），可致心慌、出汗、头晕甚至昏迷', department: '内分泌科 / 急诊', urgency: 'high', advice: '立即进食含糖食物并测血糖；意识不清或反复低血糖需急诊评估。' },
  },
  {
    id: 'hba1c', name: '糖化血红蛋白', aliases: ['糖化血红蛋白', 'hba1c', '糖化'],
    category: '血糖与血脂', unit: '%', refRange: '4.0–6.0',
    high: { meaning: '反映近 2–3 个月平均血糖，≥6.5% 提示糖尿病', department: '内分泌科', urgency: 'medium', advice: '升高提示血糖控制不佳或新发糖尿病，需内分泌科规范管理。' },
    low: { meaning: '可见于溶血、贫血或频繁低血糖', department: '内分泌科', urgency: 'low', advice: '结合血糖与血常规评估，必要时咨询内分泌科。' },
  },
  {
    id: 'tc', name: '总胆固醇', aliases: ['总胆固醇', 'tc', '胆固醇', 'chol'],
    category: '血糖与血脂', unit: 'mmol/L', refRange: '<5.2',
    high: { meaning: '提示血脂异常，增加动脉粥样硬化与心血管疾病风险', department: '心血管内科 / 内分泌科', urgency: 'medium', advice: '结合LDL-C评估；持续升高需生活方式干预，必要时降脂治疗。' },
    low: { meaning: '见于营养不良、肝病、甲亢', department: '全科医学科', urgency: 'low', advice: '查找基础病因，一般无需针对处理。' },
  },
  {
    id: 'tg', name: '甘油三酯', aliases: ['甘油三酯', 'tg', 'trig'],
    category: '血糖与血脂', unit: 'mmol/L', refRange: '<1.7',
    high: { meaning: '血脂异常，重度升高（>5.6）有诱发急性胰腺炎风险', department: '内分泌科 / 心血管内科', urgency: 'medium', advice: '控制精制碳水与酒精、减重；重度升高需尽快就诊并用药。' },
    low: { meaning: '临床意义有限', department: '全科医学科', urgency: 'low', advice: '通常无需处理。' },
  },
  {
    id: 'ldl', name: '低密度脂蛋白胆固醇', aliases: ['低密度脂蛋白', '低密度脂蛋白胆固醇', 'ldl', 'ldl-c', 'ldlc'],
    category: '血糖与血脂', unit: 'mmol/L', refRange: '<3.4',
    high: { meaning: '“坏胆固醇”升高，是动脉粥样硬化的主要危险因素', department: '心血管内科', urgency: 'medium', advice: '是调脂治疗的核心靶点，高危人群目标更严；需生活方式干预+必要时他汀治疗。' },
    low: { meaning: '通常为理想状态', department: '心血管内科', urgency: 'low', advice: '无需处理。' },
  },
  {
    id: 'hdl', name: '高密度脂蛋白胆固醇', aliases: ['高密度脂蛋白', '高密度脂蛋白胆固醇', 'hdl', 'hdl-c', 'hdlc'],
    category: '血糖与血脂', unit: 'mmol/L', refRange: '>1.0（男）/ >1.3（女）',
    high: { meaning: '“好胆固醇”偏高，通常对心血管有保护作用', department: '心血管内科', urgency: 'low', advice: '无需处理。' },
    low: { meaning: '降低提示心血管疾病风险增加', department: '心血管内科', urgency: 'low', advice: '通过运动、戒烟、减重、健康饮食提升HDL。' },
  },

  // ==================== 电解质 ====================
  {
    id: 'k', name: '血钾', aliases: ['钾', '血钾', 'k+', 'k'],
    category: '电解质', unit: 'mmol/L', refRange: '3.5–5.3',
    high: { meaning: '高钾血症，可致严重心律失常，常见于肾功能不全、药物影响', department: '急诊 / 肾内科', urgency: 'high', advice: '明显升高（>5.5）需尽快就医；伴心悸、乏力、口周麻木应急诊。' },
    low: { meaning: '低钾血症，可致乏力、心律失常，见于腹泻、利尿剂等', department: '急诊 / 全科医学科', urgency: 'high', advice: '明显降低（<3.0）需尽快就医补钾，排查病因。' },
  },
  {
    id: 'na', name: '血钠', aliases: ['钠', '血钠', 'na+', 'na'],
    category: '电解质', unit: 'mmol/L', refRange: '137–147',
    high: { meaning: '高钠血症，多与脱水、摄入过多或尿崩症相关', department: '全科医学科 / 内分泌科', urgency: 'medium', advice: '纠正脱水；严重升高伴意识改变需急诊。' },
    low: { meaning: '低钠血症，见于饮水过多、心肝肾功能异常、某些药物', department: '全科医学科 / 急诊', urgency: 'medium', advice: '明显降低（<125）需尽快就医，查找病因。' },
  },
  {
    id: 'ca', name: '血钙', aliases: ['血钙', '钙离子', 'ca2+', 'ca'],
    category: '电解质', unit: 'mmol/L', refRange: '2.11–2.52',
    high: { meaning: '高钙血症，见于甲状旁腺功能亢进、恶性肿瘤、维生素D过量', department: '内分泌科', urgency: 'medium', advice: '持续升高需查甲状旁腺激素等，排查病因。' },
    low: { meaning: '低钙血症，可见于维生素D缺乏、甲状旁腺功能减退、肾病', department: '内分泌科', urgency: 'medium', advice: '伴手足麻木、抽搐需尽快就医；评估维生素D与甲状旁腺功能。' },
  },
  {
    id: 'p', name: '血磷', aliases: ['血磷', '磷离子', 'p'],
    category: '电解质', unit: 'mmol/L', refRange: '0.85–1.51',
    high: { meaning: '见于肾功能不全、甲状旁腺功能减退', department: '肾内科', urgency: 'medium', advice: '结合肾功能评估，慢性肾病者需控制磷摄入。' },
    low: { meaning: '见于营养不良、维生素D缺乏、长期使用某些药物', department: '全科医学科', urgency: 'low', advice: '查找病因，改善营养。' },
  },

  // ==================== 心肌标志物 ====================
  {
    id: 'ctn', name: '肌钙蛋白', aliases: ['肌钙蛋白', 'ctni', 'ctnt', 'ctn', 'tni', 'tnt', 'troponin'],
    category: '心肌标志物', unit: 'ng/mL', refRange: '低于检测上限',
    high: { meaning: '提示心肌损伤，最常见于急性心肌梗死，也见于心肌炎、心衰等', department: '心血管内科 / 急诊', urgency: 'high', advice: '升高需立即急诊评估，尤其伴胸痛、气短时；不要自行观察。' },
    low: { meaning: '正常', department: '心血管内科', urgency: 'low', advice: '无需处理。' },
  },
  {
    id: 'ckmb', name: '肌酸激酶同工酶', aliases: ['肌酸激酶同工酶', 'ckmb', 'ck-mb', '肌酸激酶mb'],
    category: '心肌标志物', unit: 'U/L', refRange: '0–25',
    high: { meaning: '提示心肌损伤，也可见于骨骼肌损伤', department: '心血管内科', urgency: 'high', advice: '结合肌钙蛋白与症状判断；伴胸痛需急诊。' },
    low: { meaning: '正常', department: '心血管内科', urgency: 'low', advice: '无需处理。' },
  },
  {
    id: 'bnp', name: '脑钠肽', aliases: ['脑钠肽', 'bnp', 'nt-probnp', 'ntprobnp', 'probnp', 'b型利钠肽'],
    category: '心肌标志物', unit: 'pg/mL', refRange: '<100（随年龄升高）',
    high: { meaning: '提示心力衰竭可能，数值越高心衰可能性越大', department: '心血管内科', urgency: 'high', advice: '明显升高伴气短、水肿、夜间憋醒需尽快心内科就诊。' },
    low: { meaning: '基本可排除心衰', department: '心血管内科', urgency: 'low', advice: '无需处理。' },
  },
  {
    id: 'myo', name: '肌红蛋白', aliases: ['肌红蛋白', 'myo', 'myoglobin'],
    category: '心肌标志物', unit: 'ng/mL', refRange: '23–72',
    high: { meaning: '见于心肌或骨骼肌损伤、剧烈运动后', department: '心血管内科', urgency: 'medium', advice: '结合肌钙蛋白判断；明显升高伴酱油色尿需警惕横纹肌溶解。' },
    low: { meaning: '正常', department: '心血管内科', urgency: 'low', advice: '无需处理。' },
  },

  // ==================== 甲状腺功能 ====================
  {
    id: 'tsh', name: '促甲状腺激素', aliases: ['促甲状腺激素', 'tsh', '促甲状腺素'],
    category: '甲状腺功能', unit: 'mIU/L', refRange: '0.27–4.2',
    high: { meaning: '常见于甲状腺功能减退（甲减），也见于垂体病变', department: '内分泌科', urgency: 'medium', advice: '伴乏力、怕冷、体重增加需查甲功全套，内分泌科评估。' },
    low: { meaning: '常见于甲状腺功能亢进（甲亢）', department: '内分泌科', urgency: 'medium', advice: '伴心悸、手抖、消瘦、多汗需查甲功，内分泌科评估。' },
  },
  {
    id: 'ft3', name: '游离三碘甲状腺原氨酸', aliases: ['游离三碘甲状腺原氨酸', 'ft3', '游离t3'],
    category: '甲状腺功能', unit: 'pmol/L', refRange: '3.1–6.8',
    high: { meaning: '提示甲亢', department: '内分泌科', urgency: 'medium', advice: '结合TSH判断，内分泌科评估。' },
    low: { meaning: '见于甲减或严重疾病（低T3综合征）', department: '内分泌科', urgency: 'low', advice: '结合TSH与临床判断，必要时内分泌科评估。' },
  },
  {
    id: 'ft4', name: '游离甲状腺素', aliases: ['游离甲状腺素', 'ft4', '游离t4'],
    category: '甲状腺功能', unit: 'pmol/L', refRange: '12–22',
    high: { meaning: '提示甲亢', department: '内分泌科', urgency: 'medium', advice: '结合TSH判断，内分泌科评估。' },
    low: { meaning: '提示甲减', department: '内分泌科', urgency: 'medium', advice: '结合TSH判断，内分泌科评估。' },
  },
  {
    id: 'tpoab', name: '抗甲状腺过氧化物酶抗体', aliases: ['甲状腺过氧化物酶抗体', 'tpoab', '抗tpo抗体', 'tpo'],
    category: '甲状腺功能', unit: 'IU/mL', refRange: '<34',
    high: { meaning: '升高提示自身免疫性甲状腺炎（如桥本甲状腺炎）', department: '内分泌科', urgency: 'medium', advice: '结合甲功判断；桥本甲状腺炎需长期随访甲状腺功能。' },
    low: { meaning: '正常', department: '内分泌科', urgency: 'low', advice: '无需处理。' },
  },
  {
    id: 'tgab', name: '抗甲状腺球蛋白抗体', aliases: ['甲状腺球蛋白抗体', 'tgab', '抗tg抗体'],
    category: '甲状腺功能', unit: 'IU/mL', refRange: '<115',
    high: { meaning: '升高提示自身免疫性甲状腺炎', department: '内分泌科', urgency: 'medium', advice: '结合甲功与TPOAb判断，内分泌科随访。' },
    low: { meaning: '正常', department: '内分泌科', urgency: 'low', advice: '无需处理。' },
  },

  // ==================== 肿瘤标志物 ====================
  {
    id: 'afp', name: '甲胎蛋白', aliases: ['甲胎蛋白', 'afp'],
    category: '肿瘤标志物', unit: 'ng/mL', refRange: '<7',
    high: { meaning: '升高提示原发性肝癌或生殖细胞肿瘤可能，也见于肝炎、肝硬化活动期', department: '肝胆外科 / 消化内科', urgency: 'high', advice: '明显或持续升高需尽快做肝脏超声/增强CT排查；有乙肝肝硬化史者需重点筛查。' },
    low: { meaning: '正常', department: '消化内科', urgency: 'low', advice: '无需处理。' },
  },
  {
    id: 'cea', name: '癌胚抗原', aliases: ['癌胚抗原', 'cea'],
    category: '肿瘤标志物', unit: 'ng/mL', refRange: '<5',
    high: { meaning: '升高可见于结直肠癌等消化道肿瘤，也见于吸烟、炎症等良性情况', department: '消化内科 / 肿瘤科', urgency: 'medium', advice: '持续升高需进一步检查（肠镜、影像）；轻度升高可复查。' },
    low: { meaning: '正常', department: '消化内科', urgency: 'low', advice: '无需处理。' },
  },
  {
    id: 'ca125', name: '糖类抗原125', aliases: ['糖类抗原125', 'ca125', 'ca-125'],
    category: '肿瘤标志物', unit: 'U/mL', refRange: '<35',
    high: { meaning: '升高常见于卵巢癌，也见于子宫内膜异位、盆腔炎、妊娠等', department: '妇科', urgency: 'medium', advice: '结合妇科超声判断；持续升高需妇科进一步评估。' },
    low: { meaning: '正常', department: '妇科', urgency: 'low', advice: '无需处理。' },
  },
  {
    id: 'ca199', name: '糖类抗原19-9', aliases: ['糖类抗原19-9', 'ca199', 'ca19-9', 'ca199'],
    category: '肿瘤标志物', unit: 'U/mL', refRange: '<37',
    high: { meaning: '升高可见于胰腺癌、胆管癌等消化道肿瘤，也见于胆管炎、胰腺炎', department: '消化内科 / 肝胆外科', urgency: 'medium', advice: '持续升高需做腹部增强CT/MRCP排查胰腺、胆道病变。' },
    low: { meaning: '正常', department: '消化内科', urgency: 'low', advice: '无需处理。' },
  },
  {
    id: 'psa', name: '前列腺特异性抗原', aliases: ['前列腺特异性抗原', 'psa', '总psa', 'tpsa'],
    category: '肿瘤标志物', unit: 'ng/mL', refRange: '<4',
    high: { meaning: '升高可见于前列腺癌、前列腺增生或前列腺炎', department: '泌尿外科', urgency: 'medium', advice: '升高需泌尿外科评估，结合游离PSA比值与MRI判断是否穿刺。' },
    low: { meaning: '正常', department: '泌尿外科', urgency: 'low', advice: '无需处理。' },
  },
  {
    id: 'ca153', name: '糖类抗原15-3', aliases: ['糖类抗原15-3', 'ca153', 'ca15-3'],
    category: '肿瘤标志物', unit: 'U/mL', refRange: '<25',
    high: { meaning: '升高可见于乳腺癌，也见于良性疾病', department: '乳腺外科', urgency: 'medium', advice: '结合乳腺超声/钼靶判断；持续升高需乳腺专科随访。' },
    low: { meaning: '正常', department: '乳腺外科', urgency: 'low', advice: '无需处理。' },
  },

  // ==================== 尿常规 ====================
  {
    id: 'upro', name: '尿蛋白', aliases: ['尿蛋白', '尿蛋白质', 'pro', 'upro'],
    category: '尿常规', unit: '-', refRange: '阴性',
    high: { meaning: '尿蛋白阳性提示肾脏损伤可能，也见于发热、剧烈运动等一过性情况', department: '肾内科', urgency: 'medium', advice: '复查尿常规+尿蛋白定量；持续阳性伴水肿、泡沫尿需肾内科评估。' },
    low: { meaning: '正常', department: '肾内科', urgency: 'low', advice: '无需处理。' },
  },
  {
    id: 'uglu', name: '尿糖', aliases: ['尿糖', 'uglu', '尿葡萄糖'],
    category: '尿常规', unit: '-', refRange: '阴性',
    high: { meaning: '尿糖阳性提示血糖可能升高，需排查糖尿病', department: '内分泌科', urgency: 'medium', advice: '查空腹/餐后血糖或糖化血红蛋白，必要时内分泌科评估。' },
    low: { meaning: '正常', department: '内分泌科', urgency: 'low', advice: '无需处理。' },
  },
  {
    id: 'ubld', name: '尿潜血/红细胞', aliases: ['尿潜血', '尿红细胞', '潜血', '隐血', 'bld'],
    category: '尿常规', unit: '-', refRange: '阴性',
    high: { meaning: '尿中带血，见于泌尿系结石、感染、肾炎或肿瘤', department: '泌尿外科 / 肾内科', urgency: 'medium', advice: '复查尿常规；伴腰痛、排尿痛或肉眼血尿需尽快泌尿外科就诊。' },
    low: { meaning: '正常', department: '泌尿外科', urgency: 'low', advice: '无需处理。' },
  },
  {
    id: 'uleu', name: '尿白细胞', aliases: ['尿白细胞', '尿白细胞酯酶', '白细胞酯酶', 'leu'],
    category: '尿常规', unit: '-', refRange: '阴性',
    high: { meaning: '提示尿路感染可能', department: '泌尿外科 / 肾内科', urgency: 'medium', advice: '伴尿频尿急尿痛提示尿路感染，需就医并做尿培养。' },
    low: { meaning: '正常', department: '泌尿外科', urgency: 'low', advice: '无需处理。' },
  },
  {
    id: 'uket', name: '尿酮体', aliases: ['尿酮体', '酮体', 'ket', 'uket'],
    category: '尿常规', unit: '-', refRange: '阴性',
    high: { meaning: '酮体阳性见于饥饿、剧烈运动，也见于糖尿病酮症', department: '内分泌科 / 急诊', urgency: 'high', advice: '糖尿病患者酮体阳性伴恶心呕吐、乏力需立即就医，警惕酮症酸中毒。' },
    low: { meaning: '正常', department: '内分泌科', urgency: 'low', advice: '无需处理。' },
  },
  {
    id: 'usg', name: '尿比重', aliases: ['尿比重', '比重', 'sg', 'usg'],
    category: '尿常规', unit: '-', refRange: '1.003–1.030',
    high: { meaning: '比重增高见于脱水、糖尿病', department: '全科医学科', urgency: 'low', advice: '补充水分后复查；反复增高需排查糖尿病。' },
    low: { meaning: '比重降低见于大量饮水、肾浓缩功能减退', department: '肾内科', urgency: 'low', advice: '持续降低需评估肾浓缩功能。' },
  },
  {
    id: 'ubil', name: '尿胆红素/尿胆原', aliases: ['尿胆红素', '尿胆原', 'bil', 'uro', '尿胆'],
    category: '尿常规', unit: '-', refRange: '阴性',
    high: { meaning: '阳性提示肝胆系统异常，如肝炎、胆道梗阻或溶血', department: '消化内科 / 肝病科', urgency: 'medium', advice: '结合肝功能、胆红素判断，行肝胆超声检查。' },
    low: { meaning: '正常', department: '消化内科', urgency: 'low', advice: '无需处理。' },
  },

  // ==================== 炎症与凝血 ====================
  {
    id: 'crp', name: 'C反应蛋白', aliases: ['c反应蛋白', 'crp', '超敏c反应蛋白', 'hs-crp', 'hscrp'],
    category: '炎症与凝血', unit: 'mg/L', refRange: '<10',
    high: { meaning: '提示感染或炎症，可见于细菌感染、风湿免疫病、组织损伤', department: '感染科 / 风湿免疫科', urgency: 'medium', advice: '结合症状判断；伴发热、明显不适需就医，查找感染或炎症病因。' },
    low: { meaning: '正常', department: '全科医学科', urgency: 'low', advice: '无需处理。' },
  },
  {
    id: 'esr', name: '红细胞沉降率', aliases: ['血沉', '红细胞沉降率', 'esr'],
    category: '炎症与凝血', unit: 'mm/h', refRange: '<20（随年龄升高）',
    high: { meaning: '非特异性炎症指标，见于感染、风湿免疫病、肿瘤、贫血', department: '风湿免疫科 / 全科医学科', urgency: 'medium', advice: '持续显著升高需查找病因，排查感染、风湿病与肿瘤。' },
    low: { meaning: '正常', department: '全科医学科', urgency: 'low', advice: '无需处理。' },
  },
  {
    id: 'pct', name: '降钙素原', aliases: ['降钙素原', 'pct'],
    category: '炎症与凝血', unit: 'ng/mL', refRange: '<0.05',
    high: { meaning: '明显升高提示细菌感染，重度升高提示脓毒症风险', department: '感染科 / 急诊', urgency: 'high', advice: '伴发热、寒战、意识改变需尽快就医；明显升高需评估是否需住院抗感染。' },
    low: { meaning: '正常，多提示非细菌性感染', department: '感染科', urgency: 'low', advice: '无需处理。' },
  },
  {
    id: 'ddimer', name: 'D-二聚体', aliases: ['d-二聚体', 'd二聚体', 'ddimer', 'd-dimer'],
    category: '炎症与凝血', unit: 'mg/L', refRange: '<0.5',
    high: { meaning: '升高提示体内存在血栓形成与纤溶，可见于深静脉血栓、肺栓塞，也见于炎症、手术、妊娠', department: '急诊 / 血管外科', urgency: 'medium', advice: '伴单侧下肢肿痛、胸闷气短、咯血需立即就医，警惕血栓栓塞。' },
    low: { meaning: '正常，基本可排除血栓', department: '急诊', urgency: 'low', advice: '无需处理。' },
  },
  {
    id: 'pt', name: '凝血酶原时间', aliases: ['凝血酶原时间', 'pt', '凝血酶原活动度'],
    category: '炎症与凝血', unit: '秒', refRange: '9.6–13.0',
    high: { meaning: '延长提示凝血功能异常，见于肝病、维生素K缺乏、使用抗凝药', department: '血液科 / 消化内科', urgency: 'medium', advice: '明显延长伴出血倾向需尽快就医；使用华法林者需调整剂量。' },
    low: { meaning: '临床意义有限', department: '血液科', urgency: 'low', advice: '通常无需处理。' },
  },
  {
    id: 'aptt', name: '活化部分凝血活酶时间', aliases: ['活化部分凝血活酶时间', 'aptt', '部分凝血活酶时间'],
    category: '炎症与凝血', unit: '秒', refRange: '25–37',
    high: { meaning: '延长提示内源性凝血途径异常，见于血友病、肝病、使用肝素', department: '血液科', urgency: 'medium', advice: '明显延长需血液科评估，排查凝血因子异常。' },
    low: { meaning: '临床意义有限', department: '血液科', urgency: 'low', advice: '通常无需处理。' },
  },
  {
    id: 'hcy', name: '同型半胱氨酸', aliases: ['同型半胱氨酸', 'hcy', 'h型高血压'],
    category: '炎症与凝血', unit: 'μmol/L', refRange: '5–15',
    high: { meaning: '升高是心脑血管疾病的独立危险因素，与叶酸、维生素B12缺乏相关', department: '心血管内科', urgency: 'medium', advice: '可补充叶酸、维生素B6/B12；伴高血压者需综合评估心血管风险。' },
    low: { meaning: '正常', department: '心血管内科', urgency: 'low', advice: '无需处理。' },
  },
  {
    id: 'fib', name: '纤维蛋白原', aliases: ['纤维蛋白原', 'fib', 'fibrinogen'],
    category: '炎症与凝血', unit: 'g/L', refRange: '2–4',
    high: { meaning: '升高见于感染、炎症、创伤，也增加血栓风险', department: '血液科 / 心血管内科', urgency: 'low', advice: '结合炎症指标判断，查找潜在炎症或血栓风险。' },
    low: { meaning: '降低见于肝功能不全、弥散性血管内凝血、纤溶亢进', department: '血液科', urgency: 'high', advice: '明显降低伴出血倾向需尽快血液科评估。' },
  },

  // ==================== 影像与检查发现 ====================
  {
    id: 'f-lungnodule', name: '肺结节', aliases: ['肺结节', '肺部结节', '磨玻璃结节', 'ggo', '肺占位'],
    category: '影像与检查发现', unit: '—', refRange: '—',
    finding: true,
    high: { meaning: '肺内结节，多为良性，需按大小与形态评估恶性风险', department: '呼吸内科 / 胸外科', urgency: 'medium', advice: '按报告建议定期随访（CT）；较大、实性成分多或高危特征者需专科评估。' },
  },
  {
    id: 'f-fattyliver', name: '脂肪肝', aliases: ['脂肪肝', '肝脏脂肪浸润', '轻度脂肪肝', '中度脂肪肝', '重度脂肪肝'],
    category: '影像与检查发现', unit: '—', refRange: '—',
    finding: true,
    high: { meaning: '肝内脂肪堆积，与肥胖、饮酒、代谢紊乱相关', department: '消化内科 / 内分泌科', urgency: 'low', advice: '减重、戒酒、控糖控脂；合并转氨酶升高或肝纤维化需专科评估。' },
  },
  {
    id: 'f-thynodule', name: '甲状腺结节', aliases: ['甲状腺结节', '甲状腺占位', '甲状腺低回声结节'],
    category: '影像与检查发现', unit: '—', refRange: '—',
    finding: true,
    high: { meaning: '甲状腺结节，绝大多数为良性，需按TI-RADS分级评估', department: '内分泌科 / 甲状腺外科', urgency: 'medium', advice: '按超声分级定期随访；高危结节需细针穿刺或专科评估。' },
  },
  {
    id: 'f-gallstone', name: '胆囊结石', aliases: ['胆囊结石', '胆结石', '胆囊泥沙样结石'],
    category: '影像与检查发现', unit: '—', refRange: '—',
    finding: true,
    high: { meaning: '胆囊内结石，可无症状，也可引起胆绞痛、胆囊炎', department: '肝胆外科 / 消化内科', urgency: 'medium', advice: '无症状可随访；反复腹痛、伴胆囊炎需肝胆外科评估是否手术。' },
  },
  {
    id: 'f-kidneystone', name: '肾结石', aliases: ['肾结石', '肾脏结石', '输尿管结石', '泌尿系结石'],
    category: '影像与检查发现', unit: '—', refRange: '—',
    finding: true,
    high: { meaning: '泌尿系结石，可引起腰腹绞痛、血尿、肾积水', department: '泌尿外科', urgency: 'medium', advice: '多饮水、适当运动；结石较大或引起梗阻、反复疼痛需泌尿外科处理。' },
  },
  {
    id: 'f-cyst', name: '囊肿（肝/肾）', aliases: ['肝囊肿', '肾囊肿', '囊肿'],
    category: '影像与检查发现', unit: '—', refRange: '—',
    finding: true,
    high: { meaning: '肝/肾囊肿多为良性，一般无需处理', department: '全科医学科', urgency: 'low', advice: '无症状定期随访；囊肿较大或压迫症状时专科评估。' },
  },
  {
    id: 'f-mass', name: '占位性病变', aliases: ['占位', '占位性病变', '肿物', '肿瘤', '团块', '异常强化'],
    category: '影像与检查发现', unit: '—', refRange: '—',
    finding: true,
    high: { meaning: '发现占位性病变，性质待定，需进一步明确良恶性', department: '肿瘤科 / 相应专科', urgency: 'high', advice: '需尽快到相应专科就诊，完善增强影像、病理等检查明确性质。' },
  },
  {
    id: 'f-osteoporosis', name: '骨密度减低/骨质疏松', aliases: ['骨密度减低', '骨质疏松', '骨量减少', 't值', 't-score'],
    category: '影像与检查发现', unit: '—', refRange: '—',
    finding: true,
    high: { meaning: '骨量减少或骨质疏松，骨折风险增加', department: '骨科 / 内分泌科', urgency: 'medium', advice: '补钙与维生素D、规律负重运动；确诊骨质疏松需抗骨质疏松治疗。' },
  },
  {
    id: 'f-hyperplasia', name: '前列腺增生', aliases: ['前列腺增生', '前列腺增大', '前列腺体积增大'],
    category: '影像与检查发现', unit: '—', refRange: '—',
    finding: true,
    high: { meaning: '前列腺体积增大，可致排尿困难、夜尿增多', department: '泌尿外科', urgency: 'low', advice: '伴排尿症状需泌尿外科评估；定期随访PSA。' },
  },
  {
    id: 'f-breastnodule', name: '乳腺结节', aliases: ['乳腺结节', '乳腺肿块', '乳腺低回声', '乳腺增生'],
    category: '影像与检查发现', unit: '—', refRange: '—',
    finding: true,
    high: { meaning: '乳腺结节，需按BI-RADS分级评估恶性风险', department: '乳腺外科', urgency: 'medium', advice: '按分级定期随访（超声/钼靶）；高危结节需穿刺或专科评估。' },
  },
];
