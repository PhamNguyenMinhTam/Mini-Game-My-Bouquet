const POLARITIES = new Set(['NEGATIVE', 'POSITIVE']);
const EVIDENCE_TYPES = new Set(['documented_symbolism', 'botanical_metaphor', 'project_interpretation']);
const VERIFICATION_STATUSES = new Set(['verified', 'pending_verification', 'not_applicable']);
const SOURCE_CATEGORIES = new Set([
  'psychological_research',
  'official_health_guidance',
  'flower_symbolism_reference',
  'botanical_reference',
]);
const UNSUPPORTED_CLAIM = /(chữa khỏi|điều trị|chẩn đoán|phòng ngừa bệnh|có thể chữa|tác dụng điều trị|đảm bảo.*khỏi)/gi;
const VIETNAMESE_TEXT = /[\u00C0-\u024F\u1E00-\u1EFF]/;

function hasUnsupportedClaim(value) {
  for (const match of value.matchAll(UNSUPPORTED_CLAIM)) {
    const precedingText = value.slice(Math.max(0, match.index - 120), match.index);
    if (/(?:không|chưa|chẳng|không phải|không được|không nên)(?:\s+\S+){0,10}\s*$/i.test(precedingText)) continue;
    return true;
  }
  return false;
}

function records(value, path, errors) {
  if (!Array.isArray(value)) {
    errors.push(`${path}: phải là một mảng.`);
    return [];
  }
  return value;
}

function text(value, path, errors, vietnamese = false) {
  if (typeof value !== 'string' || value.trim() === '') {
    errors.push(`${path}: cần có nội dung không rỗng.`);
    return;
  }
  if (vietnamese && !VIETNAMESE_TEXT.test(value)) errors.push(`${path}: cần có nội dung tiếng Việt.`);
}

function uniqueBy(items, key, path, errors) {
  const found = new Set();
  for (const item of items) {
    const value = item?.[key];
    if (value === undefined || value === null || value === '') continue;
    if (found.has(value)) errors.push(`${path}: giá trị "${value}" bị trùng.`);
    found.add(value);
  }
  return found;
}

export function validateKnowledgeBase(data) {
  const errors = [];
  if (!data || typeof data !== 'object') return ['knowledgeBase: cần là một đối tượng dữ liệu.'];
  const {manifest} = data;
  if (!manifest || typeof manifest !== 'object') {
    errors.push('manifest: bị thiếu hoặc không hợp lệ.');
  } else {
    if (manifest.version !== '2.0.0') errors.push('manifest.version: phải là "2.0.0".');
    if (manifest.locale !== 'vi-VN') errors.push('manifest.locale: phải là "vi-VN".');
    if (manifest.referencePeriodDays !== 14) errors.push('manifest.referencePeriodDays: phải là 14.');
    if (manifest.clinicalInstrument !== false) errors.push('manifest.clinicalInstrument: phải là false.');
  }

  const scales = records(data.responseScales, 'responseScales', errors);
  const questions = records(data.questions, 'questions', errors);
  const flowers = records(data.flowers, 'flowers', errors);
  const messages = records(data.messages, 'messages', errors);
  const sources = records(data.researchSources, 'researchSources', errors);
  const evidence = records(data.flowerEvidence, 'flowerEvidence', errors);
  const groups = records(data.narrativeGroups, 'narrativeGroups', errors);

  if (manifest) {
    for (const [field, items] of [
      ['questionCount', questions],
      ['flowerCount', flowers],
      ['messageCount', messages],
    ]) {
      if (manifest[field] !== items.length) errors.push(`manifest.${field}: khai báo ${manifest[field]}, dữ liệu có ${items.length}.`);
    }
    if (questions.length !== 10) errors.push(`questions: cần đúng 10 câu, hiện có ${questions.length}.`);
    if (flowers.length !== 50) errors.push(`flowers: cần đúng 50 mục, hiện có ${flowers.length}.`);
    if (messages.length !== 50) errors.push(`messages: cần đúng 50 mục, hiện có ${messages.length}.`);
  }

  if (scales.length !== 1) errors.push(`responseScales: cần đúng một thang, hiện có ${scales.length}.`);
  const scaleIds = uniqueBy(scales, 'id', 'responseScales.id', errors);
  for (const [index, scale] of scales.entries()) {
    const path = `responseScales[${index}]`;
    const levels = records(scale?.levels, `${path}.levels`, errors);
    if (levels.length !== 5) errors.push(`${path}.levels: cần đúng 5 mức.`);
    const values = levels.map(level => level?.value);
    if (new Set(values).size !== values.length) errors.push(`${path}.levels: giá trị bị trùng.`);
    if (values.some(value => !Number.isInteger(value) || value < 0 || value > 4)) {
      errors.push(`${path}.levels: mỗi giá trị phải là số nguyên từ 0 đến 4.`);
    }
    for (const [levelIndex, level] of levels.entries()) {
      text(level?.responseId, `${path}.levels[${levelIndex}].responseId`, errors);
      text(level?.label, `${path}.levels[${levelIndex}].label`, errors, true);
    }
    if (scale?.id !== 'frequency_5') errors.push(`${path}.id: cần là "frequency_5".`);
    if (scale?.referencePeriodDays !== 14) errors.push(`${path}.referencePeriodDays: cần là 14.`);
    text(scale?.displayInstruction, `${path}.displayInstruction`, errors, true);
  }
  if (manifest && scales[0]?.levels?.length !== manifest.responseLevelCount) {
    errors.push('manifest.responseLevelCount: không khớp số mức đáp ứng.');
  }

  const sourceIds = uniqueBy(sources, 'id', 'researchSources.id', errors);
  for (const [index, source] of sources.entries()) {
    const path = `researchSources[${index}]`;
    if (!source?.id) errors.push(`${path}.id: bị thiếu.`);
    if (!SOURCE_CATEGORIES.has(source?.category)) errors.push(`${path}.category: không hợp lệ.`);
    text(source?.title, `${path}.title`, errors);
    text(source?.application, `${path}.application`, errors, true);
    text(source?.limitations, `${path}.limitations`, errors, true);
    if (source?.url) {
      try {
        const url = new URL(source.url);
        if (!['http:', 'https:'].includes(url.protocol)) errors.push(`${path}.url: chỉ chấp nhận HTTP(S).`);
      } catch {
        errors.push(`${path}.url: URL không hợp lệ.`);
      }
    } else if (!source?.doi) {
      errors.push(`${path}: cần có URL hoặc DOI.`);
    }
    if (source?.doi && !/^[\w.\/-]+$/.test(source.doi)) errors.push(`${path}.doi: DOI không hợp lệ.`);
  }

  const groupIds = uniqueBy(groups, 'id', 'narrativeGroups.id', errors);
  if (groups.length !== 5) errors.push(`narrativeGroups: cần đúng 5 nhóm, hiện có ${groups.length}.`);
  for (const [index, group] of groups.entries()) {
    const path = `narrativeGroups[${index}]`;
    text(group?.title, `${path}.title`, errors, true);
    text(group?.purpose, `${path}.purpose`, errors, true);
    if (!Number.isInteger(group?.order) || group.order < 1) errors.push(`${path}.order: cần là số nguyên dương.`);
    if (!Array.isArray(group?.questionIds)) errors.push(`${path}.questionIds: cần là một mảng.`);
    else for (const questionId of group.questionIds) {
      if (!questions.some(question => question?.id === questionId)) errors.push(`${path}.questionIds: không tìm thấy câu ${questionId}.`);
    }
  }
  uniqueBy(groups, 'order', 'narrativeGroups.order', errors);

  const questionIds = uniqueBy(questions, 'id', 'questions.id', errors);
  uniqueBy(questions, 'order', 'questions.order', errors);
  for (const [index, question] of questions.entries()) {
    const path = `questions[${index}]`;
    text(question?.id, `${path}.id`, errors);
    if (!Number.isInteger(question?.order) || question.order < 1) errors.push(`${path}.order: cần là số nguyên dương.`);
    for (const field of ['topic', 'title', 'text', 'rationale']) text(question?.[field], `${path}.${field}`, errors, ['title', 'text', 'rationale'].includes(field));
    if (!POLARITIES.has(question?.polarity)) errors.push(`${path}.polarity: phải là NEGATIVE hoặc POSITIVE.`);
    if (!scaleIds.has(question?.responseScaleId)) errors.push(`${path}.responseScaleId: không tham chiếu thang hợp lệ.`);
    if (question?.referencePeriodDays !== manifest?.referencePeriodDays) errors.push(`${path}.referencePeriodDays: không khớp manifest.`);
    if (!groupIds.has(question?.narrativeGroup)) errors.push(`${path}.narrativeGroup: không tham chiếu nhóm hợp lệ.`);
    if (!Array.isArray(question?.researchSourceIds) || question.researchSourceIds.length === 0) {
      errors.push(`${path}.researchSourceIds: cần ít nhất một nguồn.`);
    } else {
      for (const sourceId of question.researchSourceIds) {
        if (!sourceIds.has(sourceId)) errors.push(`${path}.researchSourceIds: không tìm thấy nguồn ${sourceId}.`);
      }
    }
    if (question?.wordingType !== 'original_research_informed') errors.push(`${path}.wordingType: phải đánh dấu là câu chữ tự soạn.`);
  }

  const mappings = new Map();
  const flowerIds = uniqueBy(flowers, 'id', 'flowers.id', errors);
  const spriteIds = uniqueBy(flowers, 'spriteId', 'flowers.spriteId', errors);
  for (const [index, flower] of flowers.entries()) {
    const path = `flowers[${index}]`;
    if (!flower?.id) errors.push(`${path}.id: bị thiếu.`);
    if (!questionIds.has(flower?.questionId)) errors.push(`${path}.questionId: không tham chiếu câu hợp lệ.`);
    if (!Number.isInteger(flower?.answerValue) || flower.answerValue < 0 || flower.answerValue > 4) {
      errors.push(`${path}.answerValue: phải là số nguyên từ 0 đến 4.`);
    }
    for (const field of ['vietnameseName', 'englishName', 'botanicalName', 'symbolicTheme', 'mappingRationale', 'spriteId', 'messageId']) {
      text(flower?.[field], `${path}.${field}`, errors, ['symbolicTheme', 'mappingRationale'].includes(field));
    }
    for (const field of ['primaryColor', 'secondaryColor']) {
      if (typeof flower?.[field] !== 'string' || !/^#[0-9a-f]{6}$/i.test(flower[field])) errors.push(`${path}.${field}: cần mã màu HEX #RRGGBB.`);
    }
    const key = `${flower?.questionId}:${flower?.answerValue}`;
    if (mappings.has(key)) errors.push(`${path}: ánh xạ ${key} bị trùng với ${mappings.get(key)}.`);
    else mappings.set(key, flower?.id);
    if (!Array.isArray(flower?.evidenceIds) || flower.evidenceIds.length === 0) errors.push(`${path}.evidenceIds: cần ít nhất một bản ghi bằng chứng.`);
  }
  for (const question of questions) {
    const count = flowers.filter(flower => flower?.questionId === question?.id).length;
    if (count !== 5) errors.push(`flowers: ${question?.id} cần đúng 5 ánh xạ, hiện có ${count}.`);
    for (let value = 0; value < 5; value++) {
      if (!mappings.has(`${question?.id}:${value}`)) errors.push(`flowers: thiếu ánh xạ ${question?.id}:${value}.`);
    }
  }
  if (mappings.size !== 50) errors.push(`flowers: cần 50 cặp câu hỏi/mức trả lời riêng biệt, hiện có ${mappings.size}.`);

  const messageIds = uniqueBy(messages, 'id', 'messages.id', errors);
  const messagesByFlower = new Map();
  for (const [index, message] of messages.entries()) {
    const path = `messages[${index}]`;
    text(message?.id, `${path}.id`, errors);
    text(message?.text, `${path}.text`, errors, true);
    if (!flowerIds.has(message?.flowerId)) errors.push(`${path}.flowerId: không tham chiếu hoa hợp lệ.`);
    if (!questionIds.has(message?.questionId)) errors.push(`${path}.questionId: không tham chiếu câu hợp lệ.`);
    if (!groupIds.has(message?.narrativeGroup)) errors.push(`${path}.narrativeGroup: không tham chiếu nhóm hợp lệ.`);
    if (!Number.isInteger(message?.answerValue) || message.answerValue < 0 || message.answerValue > 4) errors.push(`${path}.answerValue: giá trị không hợp lệ.`);
    if (message?.language !== 'vi-VN') errors.push(`${path}.language: phải là "vi-VN".`);
    if (message?.contentType !== 'original_supportive_message') errors.push(`${path}.contentType: không đúng loại nội dung.`);
    if (typeof message?.text === 'string') {
      if (!message.text.toLowerCase().includes('bạn')) errors.push(`${path}.text: cần xưng hô với người chơi là "bạn".`);
      if (/^(gửi bạn|chào bạn)[,:]/i.test(message.text.trim())) errors.push(`${path}.text: không được có lời chào riêng.`);
      if (message.text.includes('Gửi đến bạn một cái ôm nhé, vì mình yêu bạn rất nhiều')) errors.push(`${path}.text: không được lặp lại lời kết cấp thư.`);
      if (hasUnsupportedClaim(message.text)) errors.push(`${path}.text: chứa một tuyên bố điều trị hoặc chẩn đoán không được hỗ trợ.`);
    }
    if (!messagesByFlower.has(message?.flowerId)) messagesByFlower.set(message?.flowerId, []);
    messagesByFlower.get(message?.flowerId).push(message);
    const flower = flowers.find(item => item?.id === message?.flowerId);
    if (flower && (message?.questionId !== flower.questionId || message?.answerValue !== flower.answerValue || message?.id !== flower.messageId)) {
      errors.push(`${path}: thông tin không khớp với hoa ${flower.id}.`);
    }
  }
  for (const flower of flowers) {
    const linked = messagesByFlower.get(flower?.id) ?? [];
    if (linked.length !== 1) errors.push(`messages: hoa ${flower?.id} cần đúng một thông điệp, hiện có ${linked.length}.`);
    if (!messageIds.has(flower?.messageId)) errors.push(`flowers: ${flower?.id} tham chiếu thông điệp ${flower?.messageId} không tồn tại.`);
  }

  const evidenceIds = uniqueBy(evidence, 'id', 'flowerEvidence.id', errors);
  const evidenceByFlower = new Map();
  for (const [index, item] of evidence.entries()) {
    const path = `flowerEvidence[${index}]`;
    if (!flowerIds.has(item?.flowerId)) errors.push(`${path}.flowerId: không tham chiếu hoa hợp lệ.`);
    if (!EVIDENCE_TYPES.has(item?.type)) errors.push(`${path}.type: phân loại bằng chứng không hợp lệ.`);
    if (!VERIFICATION_STATUSES.has(item?.verificationStatus)) errors.push(`${path}.verificationStatus: trạng thái không hợp lệ.`);
    text(item?.supportedConcept, `${path}.supportedConcept`, errors);
    text(item?.mappingRationale, `${path}.mappingRationale`, errors, true);
    if (item?.sourceId !== null && !sourceIds.has(item?.sourceId)) errors.push(`${path}.sourceId: không tham chiếu nguồn hợp lệ.`);
    if (item?.type === 'project_interpretation' && (item?.sourceId !== null || item?.verificationStatus !== 'not_applicable')) {
      errors.push(`${path}: diễn giải của dự án phải có sourceId null và trạng thái not_applicable.`);
    }
    if (item?.type === 'documented_symbolism' && (item?.verificationStatus !== 'verified' || sources.find(source => source?.id === item?.sourceId)?.category !== 'flower_symbolism_reference')) {
      errors.push(`${path}: biểu tượng văn hóa chỉ được xác nhận bằng nguồn văn hóa đã kiểm tra.`);
    }
    if (item?.type === 'botanical_metaphor' && (item?.verificationStatus !== 'verified' || sources.find(source => source?.id === item?.sourceId)?.category !== 'botanical_reference')) {
      errors.push(`${path}: ẩn dụ thực vật cần nguồn thực vật học đã kiểm tra.`);
    }
    if (!evidenceByFlower.has(item?.flowerId)) evidenceByFlower.set(item?.flowerId, new Set());
    evidenceByFlower.get(item?.flowerId).add(item?.id);
  }
  for (const flower of flowers) {
    for (const evidenceId of flower?.evidenceIds ?? []) {
      if (!evidenceIds.has(evidenceId)) errors.push(`flowers: ${flower?.id} tham chiếu bằng chứng ${evidenceId} không tồn tại.`);
      else if (!evidence.find(item => item?.id === evidenceId)?.flowerId || evidence.find(item => item.id === evidenceId).flowerId !== flower.id) {
        errors.push(`flowers: bằng chứng ${evidenceId} không thuộc ${flower?.id}.`);
      }
    }
    if ((evidenceByFlower.get(flower?.id)?.size ?? 0) === 0) errors.push(`flowerEvidence: thiếu hồ sơ riêng cho ${flower?.id}.`);
  }

  const questionsInGroups = new Map();
  for (const group of groups) {
    for (const questionId of group?.questionIds ?? []) {
      questionsInGroups.set(questionId, (questionsInGroups.get(questionId) ?? 0) + 1);
    }
  }
  for (const question of questions) {
    if (questionsInGroups.get(question?.id) !== 1) errors.push(`narrativeGroups: ${question?.id} phải thuộc đúng một nhóm.`);
    if (!groups.find(group => group?.id === question?.narrativeGroup)?.questionIds?.includes(question?.id)) {
      errors.push(`narrativeGroups: nhóm của ${question?.id} không liệt kê câu này.`);
    }
  }

  for (const collection of [questions, flowers, messages, evidence]) {
    for (const record of collection) {
      for (const value of Object.values(record ?? {})) {
        if (typeof value === 'string' && hasUnsupportedClaim(value)) {
          errors.push(`Nội dung "${value.slice(0, 40)}..." chứa tuyên bố điều trị/chẩn đoán không được hỗ trợ.`);
        }
      }
    }
  }

  return [...new Set(errors)];
}

export function assertValidKnowledgeBase(data) {
  const errors = validateKnowledgeBase(data);
  if (errors.length) throw new Error(`Knowledge base không hợp lệ:\n- ${errors.join('\n- ')}`);
  return true;
}
