const POLARITIES = new Set(['NEGATIVE', 'POSITIVE']);
const EVIDENCE_TYPES = new Set(['documented_symbolism', 'botanical_metaphor', 'project_interpretation']);
const VERIFICATION_STATUSES = new Set(['verified', 'pending_verification', 'unsupported', 'not_applicable']);
const EVIDENCE_CLASSIFICATIONS = new Set([
  'validated_instrument',
  'peer_reviewed_research',
  'official_health_guidance',
  'historical_symbolism',
  'cultural_symbolism',
  'botanical_reference',
  'project_design_decision',
]);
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

export function validateDailyCare(data, researchSources = []) {
  const errors = [];
  if (!data || typeof data !== 'object') return ['dailyCare: cần là một đối tượng dữ liệu.'];
  if (data.status !== 'planned_not_activated') errors.push('dailyCare.status: cần là planned_not_activated.');
  if (data.scoreCalculation !== false || data.clinicalInstrument !== false) {
    errors.push('dailyCare: không được tính điểm hoặc được khai báo là công cụ lâm sàng.');
  }
  const scales = records(data.scales, 'dailyCare.scales', errors);
  const questions = records(data.questions, 'dailyCare.questions', errors);
  const scaleIds = uniqueBy(scales, 'id', 'dailyCare.scales.id', errors);
  const questionIds = uniqueBy(questions, 'id', 'dailyCare.questions.id', errors);
  if (scales.length < 3) errors.push('dailyCare.scales: cần nhiều loại thang đáp ứng.');
  if (questions.length !== 12) errors.push(`dailyCare.questions: cần đúng 12 câu, hiện có ${questions.length}.`);
  const sourceIds = new Set(researchSources.map(source => source.id));

  for (const [index, scale] of scales.entries()) {
    const path = `dailyCare.scales[${index}]`;
    const levels = records(scale?.levels, `${path}.levels`, errors);
    if (levels.length < 3) errors.push(`${path}.levels: cần ít nhất ba mức thực chất.`);
    if (scale?.scoreable !== false || scale?.assumedEqualIntervals !== false) {
      errors.push(`${path}: thang phải không tính điểm và không giả định khoảng cách bằng nhau.`);
    }
    const values = levels.map(level => level?.value);
    if (new Set(values).size !== values.length ||
        values.some(value => !Number.isInteger(value) || value < 0)) {
      errors.push(`${path}.levels: giá trị phải là số nguyên không trùng lặp.`);
    }
    for (const [levelIndex, level] of levels.entries()) {
      text(level?.label, `${path}.levels[${levelIndex}].label`, errors, true);
    }
  }

  for (const [index, question] of questions.entries()) {
    const path = `dailyCare.questions[${index}]`;
    text(question?.title, `${path}.title`, errors, true);
    text(question?.question, `${path}.question`, errors, true);
    if (!scaleIds.has(question?.responseScaleId)) errors.push(`${path}.responseScaleId: không tham chiếu thang hợp lệ.`);
    const scale = scales.find(item => item.id === question?.responseScaleId);
    const levels = records(question?.levels, `${path}.levels`, errors);
    if (scale && levels.length !== scale.levels.length) errors.push(`${path}.levels: không khớp số đáp án của thang.`);
    if (question?.scoreable !== false) errors.push(`${path}.scoreable: phải là false.`);
    if (question?.verificationStatus !== 'planned_not_activated') errors.push(`${path}.verificationStatus: phải là planned_not_activated.`);
    if (!question?.skip || question.skip.allowed !== true || question.skip.value !== null ||
        question.skip.countsAsResponse !== false || question.skip.affectsReward !== false) {
      errors.push(`${path}.skip: bỏ qua phải tách biệt, không tính là đáp án và không ảnh hưởng phần thưởng.`);
    }
    if (!Array.isArray(question?.researchSourceIds) || question.researchSourceIds.length === 0) {
      errors.push(`${path}.researchSourceIds: cần ít nhất một nguồn tham khảo.`);
    } else for (const sourceId of question.researchSourceIds) {
      if (researchSources.length && !sourceIds.has(sourceId)) errors.push(`${path}.researchSourceIds: không tìm thấy ${sourceId}.`);
    }
    for (const [levelIndex, level] of levels.entries()) {
      const levelPath = `${path}.levels[${levelIndex}]`;
      text(level?.label, `${levelPath}.label`, errors, true);
      text(level?.neutralInterpretation, `${levelPath}.neutralInterpretation`, errors, true);
      text(level?.supportiveResponse, `${levelPath}.supportiveResponse`, errors, true);
      if (level?.value !== scale?.levels?.[levelIndex]?.value ||
          level?.label !== scale?.levels?.[levelIndex]?.label) {
        errors.push(`${levelPath}: không khớp đáp án trong thang.`);
      }
      if (hasUnsupportedClaim(level?.supportiveResponse ?? '')) errors.push(`${levelPath}.supportiveResponse: có tuyên bố điều trị/chẩn đoán.`);
    }
  }
  if (questionIds.size !== questions.length) errors.push('dailyCare.questions: ID câu hỏi bị trùng.');
  return [...new Set(errors)];
}

function validateSupplementalData(data, sources) {
  const errors = [];
  const sourceIds = new Set(sources.map(source => source.id));
  const questionById = new Map((data.questions ?? []).map(question => [question.id, question]));
  const flowerById = new Map((data.flowers ?? []).map(flower => [flower.id, flower]));
  const messageById = new Map((data.messages ?? []).map(message => [message.id, message]));
  const strategyById = new Map((data.supportiveStrategies ?? []).map(strategy => [strategy.id, strategy]));

  const requiredSources = Array.from({length: 14}, (_, index) => `R${String(index + 1).padStart(2, '0')}`);
  for (const sourceId of requiredSources) {
    if (!sourceIds.has(sourceId)) errors.push(`researchSources: thiếu nguồn ${sourceId}.`);
  }

  const interpretations = records(data.responseInterpretations, 'responseInterpretations', errors);
  const interpretationIds = uniqueBy(interpretations, 'id', 'responseInterpretations.id', errors);
  const interpretationPairs = new Set();
  if (interpretations.length !== 50) errors.push(`responseInterpretations: cần đúng 50 mục, hiện có ${interpretations.length}.`);
  for (const [index, item] of interpretations.entries()) {
    const path = `responseInterpretations[${index}]`;
    const question = questionById.get(item?.questionId);
    const flower = flowerById.get(item?.flowerId);
    const message = messageById.get(item?.messageId);
    text(item?.construct, `${path}.construct`, errors);
    for (const field of ['reportedExperience', 'neutralInterpretation', 'supportiveGoal', 'interpretationLimitations']) {
      text(item?.[field], `${path}.${field}`, errors, true);
    }
    const pair = `${item?.questionId}:${item?.answerValue}`;
    if (interpretationPairs.has(pair)) errors.push(`${path}: cặp câu hỏi/đáp án ${pair} bị trùng.`);
    interpretationPairs.add(pair);
    if (!question || item?.construct !== question.topic || item?.polarity !== question.polarity) {
      errors.push(`${path}: construct hoặc polarity không khớp câu hỏi.`);
    }
    if (!Number.isInteger(item?.answerValue) || item.answerValue < 0 || item.answerValue > 4) errors.push(`${path}.answerValue: cần là số từ 0 đến 4.`);
    if (!flower || flower.questionId !== item?.questionId || flower.answerValue !== item?.answerValue) {
      errors.push(`${path}.flowerId: ánh xạ không khớp câu trả lời.`);
    }
    if (!message || message.flowerId !== item?.flowerId || message.id !== flower?.messageId) {
      errors.push(`${path}.messageId: thông điệp không khớp hoa.`);
    }
    if (item?.evidenceClassification !== 'project_design_decision' || item?.verificationStatus !== 'not_applicable') {
      errors.push(`${path}: diễn giải của dự án phải được phân loại là quyết định thiết kế, không phải kết quả đã kiểm chứng.`);
    }
    if (!Array.isArray(item?.supportiveStrategyIds) || item.supportiveStrategyIds.length === 0) {
      errors.push(`${path}.supportiveStrategyIds: cần ít nhất một chiến lược.`);
    } else for (const strategyId of item.supportiveStrategyIds) {
      if (!strategyById.has(strategyId)) errors.push(`${path}.supportiveStrategyIds: không tìm thấy ${strategyId}.`);
    }
    if (!Array.isArray(item?.researchSourceIds) || item.researchSourceIds.length === 0) {
      errors.push(`${path}.researchSourceIds: cần ít nhất một nguồn.`);
    } else for (const sourceId of item.researchSourceIds) {
      if (!sourceIds.has(sourceId)) errors.push(`${path}.researchSourceIds: không tìm thấy ${sourceId}.`);
    }
    if (hasUnsupportedClaim(item?.neutralInterpretation ?? '')) errors.push(`${path}.neutralInterpretation: chứa tuyên bố điều trị/chẩn đoán.`);
  }
  if (interpretationPairs.size !== 50 || interpretationIds.size !== interpretations.length) {
    errors.push('responseInterpretations: cần đủ 50 cặp câu hỏi/đáp án và ID duy nhất.');
  }

  const strategies = records(data.supportiveStrategies, 'supportiveStrategies', errors);
  const strategyIds = uniqueBy(strategies, 'id', 'supportiveStrategies.id', errors);
  if (strategies.length !== 10) errors.push(`supportiveStrategies: cần đúng 10 mục, hiện có ${strategies.length}.`);
  for (const [index, strategy] of strategies.entries()) {
    const path = `supportiveStrategies[${index}]`;
    text(strategy?.name, `${path}.name`, errors);
    for (const field of ['purpose', 'limitations']) text(strategy?.[field], `${path}.${field}`, errors, true);
    if (strategy?.evidenceStatus !== 'design_hypothesis' ||
        strategy?.evidenceClassification !== 'project_design_decision') {
      errors.push(`${path}: chiến lược phải được ghi nhận là giả thuyết thiết kế.`);
    }
    if (!['verified', 'pending_verification'].includes(strategy?.sourceVerificationStatus)) {
      errors.push(`${path}.sourceVerificationStatus: trạng thái không hợp lệ.`);
    }
    if (!Array.isArray(strategy?.researchSourceIds) || strategy.researchSourceIds.length === 0) {
      errors.push(`${path}.researchSourceIds: cần ít nhất một nguồn.`);
    } else for (const sourceId of strategy.researchSourceIds) {
      if (!sourceIds.has(sourceId)) errors.push(`${path}.researchSourceIds: không tìm thấy ${sourceId}.`);
    }
  }

  const visualSpecifications = records(data.flowerVisualSpecifications, 'flowerVisualSpecifications', errors);
  const visualIds = uniqueBy(visualSpecifications, 'id', 'flowerVisualSpecifications.id', errors);
  const visualFlowerIds = uniqueBy(visualSpecifications, 'flowerId', 'flowerVisualSpecifications.flowerId', errors);
  if (visualSpecifications.length !== 50) errors.push(`flowerVisualSpecifications: cần đúng 50 mục, hiện có ${visualSpecifications.length}.`);
  for (const [index, visual] of visualSpecifications.entries()) {
    const path = `flowerVisualSpecifications[${index}]`;
    const flower = flowerById.get(visual?.flowerId);
    for (const field of [
      'displayName',
      'englishName',
      'botanicalName',
      'growthForm',
      'flowerHeadShape',
      'petalStructure',
      'centerStructure',
      'leafShape',
      'stemType',
      'productionNote',
    ]) {
      text(visual?.[field], `${path}.${field}`, errors);
    }
    if (!flower || visual?.displayName !== flower.vietnameseName || visual?.botanicalName !== flower.botanicalName) {
      errors.push(`${path}: danh tính hoa không khớp dữ liệu chuẩn.`);
    }
    if (!['species', 'genus', 'hybrid', 'cultivar'].includes(visual?.taxonomicRank)) {
      errors.push(`${path}.taxonomicRank: cấp phân loại không hợp lệ.`);
    }
    if (!['verified', 'pending_verification'].includes(visual?.botanicalIdentityStatus) ||
        !['verified', 'partially_verified'].includes(visual?.morphologyVerificationStatus) ||
        !['verified', 'pending_verification'].includes(visual?.verificationStatus) ||
        typeof visual?.graphicsReady !== 'boolean') {
      errors.push(`${path}: trạng thái xác minh/sẵn sàng không được phản ánh chính xác.`);
    }
    if (!Array.isArray(visual?.primaryColors) || visual.primaryColors.length === 0 ||
        !Array.isArray(visual?.secondaryColors) ||
        !Array.isArray(visual?.botanicalColorRange)) {
      errors.push(`${path}: palette và dải màu thực vật phải là các mảng.`);
    }
    if (!Array.isArray(visual?.distinctiveFeatures) || visual.distinctiveFeatures.length < 3) {
      errors.push(`${path}.distinctiveFeatures: cần ít nhất ba đặc điểm hình thái.`);
    }
    if (!Array.isArray(visual?.botanicalSourceIds)) {
      errors.push(`${path}.botanicalSourceIds: cần là một mảng.`);
    } else for (const sourceId of visual.botanicalSourceIds) {
      if (!sourceIds.has(sourceId)) errors.push(`${path}.botanicalSourceIds: không tìm thấy ${sourceId}.`);
    }
    if (!Array.isArray(visual?.visualReferenceSourceIds)) {
      errors.push(`${path}.visualReferenceSourceIds: cần là một mảng.`);
    } else for (const sourceId of visual.visualReferenceSourceIds) {
      if (!sourceIds.has(sourceId)) errors.push(`${path}.visualReferenceSourceIds: không tìm thấy ${sourceId}.`);
    }
    if (visual?.botanicalIdentityStatus === 'verified' &&
        !(visual.botanicalSourceIds ?? []).some(id => sources.find(source => source.id === id)?.verificationStatus === 'verified')) {
      errors.push(`${path}: danh tính được xác minh nhưng không có nguồn thực vật đã xác minh.`);
    }
    if (visual?.graphicsReady !== (
      visual?.botanicalIdentityStatus === 'verified' &&
      visual?.morphologyVerificationStatus === 'verified' &&
      visual?.botanicalColorRange?.length > 0
    )) {
      errors.push(`${path}.graphicsReady: trạng thái không khớp bằng chứng danh tính, hình thái và màu.`);
    }
    if (visual?.graphicsReady && visual?.verificationStatus !== 'verified') {
      errors.push(`${path}.verificationStatus: graphics-ready cần trạng thái verified.`);
    }
    if (!visual?.graphicsReady && typeof visual?.readinessBlocker !== 'string') {
      errors.push(`${path}.readinessBlocker: mục chưa sẵn sàng cần nêu blocker.`);
    }
  }
  if (visualIds.size !== visualSpecifications.length || visualFlowerIds.size !== 50) {
    errors.push('flowerVisualSpecifications: cần ID và flowerId duy nhất cho đủ 50 hoa.');
  }

  const graphicsManifest = data.graphicsProductionManifest;
  const graphicsEntries = records(graphicsManifest?.entries, 'graphicsProductionManifest.entries', errors);
  const graphicsFlowerIds = uniqueBy(graphicsEntries, 'flowerId', 'graphicsProductionManifest.entries.flowerId', errors);
  const graphicsSpriteIds = uniqueBy(graphicsEntries, 'spriteId', 'graphicsProductionManifest.entries.spriteId', errors);
  const renderGroups = new Set([
    'radial_flowers',
    'layered_flowers',
    'composite_flower_heads',
    'clustered_flowers',
    'flower_spikes',
    'bell_shaped_flowers',
    'cup_shaped_flowers',
    'trumpet_shaped_flowers',
    'orchid_flowers',
    'asymmetrical_flowers',
    'spadix_spathe_flowers',
  ]);
  if (graphicsEntries.length !== 50 || graphicsFlowerIds.size !== 50) {
    errors.push('graphicsProductionManifest.entries: cần 50 flowerId únicos.');
  }
  for (const [index, entry] of graphicsEntries.entries()) {
    const path = `graphicsProductionManifest.entries[${index}]`;
    const flower = flowerById.get(entry?.flowerId);
    const visual = visualSpecifications.find(item => item.flowerId === entry?.flowerId);
    if (!flower || entry?.botanicalIdentity !== flower.botanicalName || entry?.spriteId !== flower.spriteId) {
      errors.push(`${path}: danh tính hoặc spriteId không khớp flower record.`);
    }
    if (!renderGroups.has(entry?.structureCategory)) errors.push(`${path}.structureCategory: nhóm render không hợp lệ.`);
    for (const field of ['requiredDistinctiveVisualFeatures', 'botanicalSourceIds', 'visualReferenceSourceIds']) {
      if (!Array.isArray(entry?.[field])) errors.push(`${path}.${field}: cần là một mảng.`);
    }
    for (const sourceId of entry?.botanicalSourceIds ?? []) {
      if (!sourceIds.has(sourceId)) errors.push(`${path}.botanicalSourceIds: không tìm thấy ${sourceId}.`);
    }
    for (const sourceId of entry?.visualReferenceSourceIds ?? []) {
      if (!sourceIds.has(sourceId)) errors.push(`${path}.visualReferenceSourceIds: không tìm thấy ${sourceId}.`);
    }
    if (entry?.visualSpecificationReadiness !== (visual?.graphicsReady ? 'ready' : 'blocked')) {
      errors.push(`${path}.visualSpecificationReadiness: không khớp với visual specification.`);
    }
  }
  if (graphicsSpriteIds.size !== graphicsEntries.length) {
    errors.push('graphicsProductionManifest.entries: spriteId bị trùng.');
  }
  if (graphicsManifest?.readiness?.graphicsReadyCount !== visualSpecifications.filter(item => item.graphicsReady).length) {
    errors.push('graphicsProductionManifest.readiness.graphicsReadyCount: không khớp dữ liệu.');
  }

  const gameEvidence = data.gameDesignEvidence;
  const businessRules = records(gameEvidence?.businessRules, 'gameDesignEvidence.businessRules', errors);
  const features = records(gameEvidence?.features, 'gameDesignEvidence.features', errors);
  const ruleIds = uniqueBy(businessRules, 'id', 'gameDesignEvidence.businessRules.id', errors);
  if (businessRules.length !== 12 || ruleIds.size !== 12) errors.push('gameDesignEvidence.businessRules: cần đủ 12 quy tắc duy nhất.');
  if (features.length < 10) errors.push('gameDesignEvidence.features: cần ma trận tính năng có ít nhất 10 mục.');
  for (const [index, feature] of features.entries()) {
    const path = `gameDesignEvidence.features[${index}]`;
    text(feature?.title, `${path}.title`, errors);
    if (!Array.isArray(feature?.researchSourceIds) || feature.researchSourceIds.length === 0) errors.push(`${path}.researchSourceIds: cần nguồn.`);
    else for (const sourceId of feature.researchSourceIds) if (!sourceIds.has(sourceId)) errors.push(`${path}.researchSourceIds: không tìm thấy ${sourceId}.`);
    for (const field of ['businessRuleIds', 'implementationFiles', 'testReferences']) {
      if (!Array.isArray(feature?.[field]) || feature[field].length === 0) errors.push(`${path}.${field}: cần ít nhất một tham chiếu.`);
    }
    if (!['verified', 'pending_verification'].includes(feature?.sourceVerificationStatus)) errors.push(`${path}.sourceVerificationStatus: trạng thái không hợp lệ.`);
  }

  const traceability = data.researchTraceability;
  const traceEntries = records(traceability?.entries, 'researchTraceability.entries', errors);
  const traceIds = uniqueBy(traceEntries, 'traceId', 'researchTraceability.entries.traceId', errors);
  if (traceEntries.length < 100) errors.push(`researchTraceability.entries: cần ít nhất 100 liên kết, hiện có ${traceEntries.length}.`);
  for (const [index, entry] of traceEntries.entries()) {
    const path = `researchTraceability.entries[${index}]`;
    for (const field of ['implementationFiles', 'testReferences']) {
      if (!Array.isArray(entry?.[field]) || entry[field].length === 0) errors.push(`${path}.${field}: cần tham chiếu.`);
    }
    if (!Array.isArray(entry?.researchSourceIds)) errors.push(`${path}.researchSourceIds: cần là mảng.`);
    else for (const sourceId of entry.researchSourceIds) if (!sourceIds.has(sourceId)) errors.push(`${path}.researchSourceIds: không tìm thấy ${sourceId}.`);
    if (!['verified', 'pending_verification'].includes(entry?.sourceVerificationStatus)) errors.push(`${path}.sourceVerificationStatus: trạng thái không hợp lệ.`);
  }
  if (traceIds.size !== traceEntries.length) errors.push('researchTraceability.entries: traceId bị trùng.');

  const release = data.releaseManifest;
  if (!release || release.datasetVersion !== '3.2.0' || release.knowledgeBaseApiVersion !== '2.2.0' ||
      release.saveSchemaVersion !== 3 || release.status !== data.manifest?.releaseStatus) {
    errors.push('releaseManifest: thiếu thông tin phiên bản hoặc trạng thái phát hành.');
  } else {
    if (release.counts?.interpretations !== interpretations.length ||
        release.counts?.flowers !== (data.flowers ?? []).length ||
        release.counts?.visualSpecifications !== visualSpecifications.length ||
        release.counts?.researchSources !== sources.length ||
        release.counts?.dailyCareQuestions !== (data.dailyCare?.questions ?? []).length) {
      errors.push('releaseManifest.counts: không khớp dữ liệu thực tế.');
    }
    const pendingVisualIds = visualSpecifications.filter(item => !item.graphicsReady).map(item => item.flowerId);
    const pendingIdentityIds = visualSpecifications.filter(item => item.botanicalIdentityStatus !== 'verified').map(item => item.flowerId);
    if (release.botanicalReadiness?.identityVerifiedCount !== visualSpecifications.length - pendingIdentityIds.length ||
        JSON.stringify(release.botanicalReadiness?.identityPendingFlowerIds) !== JSON.stringify(pendingIdentityIds) ||
        data.manifest.step04Readiness !== (pendingVisualIds.length ? 'not_ready' : 'ready') ||
        release.botanicalReadiness?.morphologyVerifiedCount !== visualSpecifications.filter(item => item.morphologyVerificationStatus === 'verified').length ||
        release.botanicalReadiness?.graphicsReadyCount !== visualSpecifications.filter(item => item.graphicsReady).length ||
        JSON.stringify(release.botanicalReadiness?.visualVerificationPendingFlowerIds) !== JSON.stringify(pendingVisualIds)) {
      errors.push('releaseManifest.botanicalReadiness: số liệu không khớp hồ sơ hình thái và danh tính.');
    }
  }
  return [...new Set(errors)];
}

export function validateKnowledgeBase(data) {
  const errors = [];
  if (!data || typeof data !== 'object') return ['knowledgeBase: cần là một đối tượng dữ liệu.'];
  const {manifest} = data;
  if (!manifest || typeof manifest !== 'object') {
    errors.push('manifest: bị thiếu hoặc không hợp lệ.');
  } else {
    if (manifest.version !== '2.2.0') errors.push('manifest.version: phải là "2.2.0".');
    if (manifest.contentVersion !== '3.2.0') errors.push('manifest.contentVersion: phải là "3.2.0".');
    if (manifest.datasetVersion !== '3.2.0') errors.push('manifest.datasetVersion: phải là "3.2.0".');
    if (manifest.schemaVersion !== 1) errors.push('manifest.schemaVersion: phải là 1.');
    if (manifest.locale !== 'vi-VN') errors.push('manifest.locale: phải là "vi-VN".');
    if (manifest.referencePeriodDays !== 14) errors.push('manifest.referencePeriodDays: phải là 14.');
    if (manifest.clinicalInstrument !== false) errors.push('manifest.clinicalInstrument: phải là false.');
    if (!Array.isArray(manifest.compatibleVersions) || !manifest.compatibleVersions.includes('2.0.0')) {
      errors.push('manifest.compatibleVersions: cần giữ tương thích với phiên bản knowledge base 2.0.0.');
    }
  }

  const scales = records(data.responseScales, 'responseScales', errors);
  const questions = records(data.questions, 'questions', errors);
  const flowers = records(data.flowers, 'flowers', errors);
  const messages = records(data.messages, 'messages', errors);
  const sources = records(data.researchSources, 'researchSources', errors);
  const evidence = records(data.flowerEvidence, 'flowerEvidence', errors);
  const groups = records(data.narrativeGroups, 'narrativeGroups', errors);
  const interpretations = records(data.responseInterpretations, 'responseInterpretations', errors);
  const strategies = records(data.supportiveStrategies, 'supportiveStrategies', errors);
  const visualSpecifications = records(data.flowerVisualSpecifications, 'flowerVisualSpecifications', errors);

  if (manifest) {
    for (const [field, items] of [
      ['questionCount', questions],
      ['flowerCount', flowers],
      ['messageCount', messages],
      ['interpretationCount', interpretations],
      ['strategyCount', strategies],
      ['visualSpecificationCount', visualSpecifications],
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
    text(scale?.methodologyNote, `${path}.methodologyNote`, errors, true);
    text(scale?.skipPolicy, `${path}.skipPolicy`, errors, true);
    if (scale?.equalIntervalsAssumed !== false || scale?.scoreCalculation !== false ||
        scale?.clinicallyValidated !== false) {
      errors.push(`${path}: thang không được xem là điểm số hoặc công cụ đã được xác nhận lâm sàng.`);
    }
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
    text(source?.relevantFinding, `${path}.relevantFinding`, errors, true);
    text(source?.verificationScope, `${path}.verificationScope`, errors, true);
    if (source?.publicationCategory !== source?.category) errors.push(`${path}.publicationCategory: phải khớp category.`);
    if (!Array.isArray(source?.evidenceClassification) || source.evidenceClassification.length === 0 ||
        source.evidenceClassification.some(value => !EVIDENCE_CLASSIFICATIONS.has(value))) {
      errors.push(`${path}.evidenceClassification: cần các phân loại bằng chứng hợp lệ.`);
    }
    if (!VERIFICATION_STATUSES.has(source?.verificationStatus) ||
        source.verificationStatus === 'not_applicable') errors.push(`${path}.verificationStatus: trạng thái nguồn không hợp lệ.`);
    if (source?.verificationStatus === 'verified' && !/^\d{4}-\d{2}-\d{2}$/.test(source?.verificationDate ?? '')) {
      errors.push(`${path}.verificationDate: nguồn đã xác minh cần ngày kiểm tra.`);
    }
    if (source?.verificationStatus === 'pending_verification' && source?.verificationDate !== null) {
      errors.push(`${path}.verificationDate: nguồn đang chờ phải để null.`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(source?.lastCheckedDate ?? '')) errors.push(`${path}.lastCheckedDate: cần ngày kiểm tra nguồn.`);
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
  const interpretationByPair = new Map(interpretations.map(item => [`${item.questionId}:${item.answerValue}`, item]));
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
    if (message?.messageReviewStatus !== 'manually_reviewed') errors.push(`${path}.messageReviewStatus: cần ghi nhận rà soát nội dung thủ công.`);
    text(message?.editorialAlignment, `${path}.editorialAlignment`, errors, true);
    if (message?.reviewedPolarity !== questions.find(question => question.id === message?.questionId)?.polarity) {
      errors.push(`${path}.reviewedPolarity: chưa khớp polarity câu hỏi.`);
    }
    const interpretation = interpretationByPair.get(`${message?.questionId}:${message?.answerValue}`);
    if (!Array.isArray(message?.supportiveStrategyIds) || message.supportiveStrategyIds.length === 0 ||
        message.supportiveStrategyIds.some(strategyId => !strategies.some(strategy => strategy.id === strategyId))) {
      errors.push(`${path}.supportiveStrategyIds: cần tham chiếu chiến lược hợp lệ.`);
    } else if (JSON.stringify(message.supportiveStrategyIds) !== JSON.stringify(interpretation?.supportiveStrategyIds)) {
      errors.push(`${path}.supportiveStrategyIds: không khớp diễn giải câu/đáp án.`);
    }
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

  errors.push(...validateSupplementalData(data, sources));
  errors.push(...validateDailyCare(data.dailyCare, sources));
  return [...new Set(errors)];
}

export function assertValidKnowledgeBase(data) {
  const errors = validateKnowledgeBase(data);
  if (errors.length) throw new Error(`Knowledge base không hợp lệ:\n- ${errors.join('\n- ')}`);
  return true;
}
