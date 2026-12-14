import {runtimeKnowledgeBase as knowledgeBase} from '../../../../knowledge-base/runtime.js';
import {createBouquetIdentity} from '../../../../knowledge-base/utils/combinationEngine.js';
import {resolveBouquet, resolveMessage} from '../../../../knowledge-base/utils/resolveKnowledgeBase.js';

export const COMPOSITION_VERSION = '2.2.0';
export const LETTER_OPENING = 'Gửi bạn,';
export const LETTER_CLOSING = 'Gửi đến bạn một cái ôm nhé, vì mình yêu bạn rất nhiều.';

const transitions = [
  {id: 'T_ACK_01', group: 'ACKNOWLEDGEMENT', text: 'Mình muốn dành một chút thời gian để lắng nghe những điều bạn vừa chia sẻ.', type: 'standalone_sentence'},
  {id: 'T_ACK_02', group: 'ACKNOWLEDGEMENT', text: 'Cảm ơn bạn vì đã dành một khoảng nhỏ trong ngày để nhìn lại những cảm xúc của mình.', type: 'standalone_sentence'},
  {id: 'T_ACK_03', group: 'ACKNOWLEDGEMENT', text: 'Có lẽ mỗi ngày đi qua đều để lại trong bạn những cảm xúc rất riêng.', type: 'standalone_sentence'},
  {id: 'T_ACK_04', group: 'ACKNOWLEDGEMENT', text: 'Hôm nay, mình muốn gửi đến bạn vài lời nhỏ, từ những bông hoa bạn vừa chọn.', type: 'standalone_sentence'},
  {id: 'T_RECOVERY_01', group: 'RECOVERY', text: 'Bên cạnh những điều ấy, mình cũng muốn nhắc bạn về những khoảng thời gian dành cho riêng mình.', type: 'standalone_sentence'},
  {id: 'T_RECOVERY_02', group: 'RECOVERY', text: 'Mình cũng mong bạn dành một chút sự quan tâm cho nhịp sống của chính mình.', type: 'standalone_sentence'},
  {id: 'T_RECOVERY_03', group: 'RECOVERY', text: 'Giữa những việc phải làm và những điều đang nghĩ đến, bạn vẫn có thể dành cho mình một nhịp nghỉ.', type: 'standalone_sentence'},
  {id: 'T_CONNECTION_01', group: 'CONNECTION', text: 'Mình cũng muốn dành vài lời cho những kết nối trong cuộc sống của bạn.', type: 'standalone_sentence'},
  {id: 'T_CONNECTION_02', group: 'CONNECTION', text: 'Có một điều khác mà mình rất muốn nhắc đến, đó là cảm giác được lắng nghe.', type: 'standalone_sentence'},
  {id: 'T_CONNECTION_03', group: 'CONNECTION', text: 'Những mối quan hệ và khoảnh khắc được sẻ chia đều có ý nghĩa riêng.', type: 'standalone_sentence'},
  {id: 'T_PERSPECTIVE_01', group: 'PERSPECTIVE', text: 'Trên hành trình trưởng thành của riêng mình, bạn có thể bước đi theo nhịp của chính bạn.', type: 'standalone_sentence'},
  {id: 'T_PERSPECTIVE_02', group: 'PERSPECTIVE', text: 'Khi nghĩ về những bước đi tiếp theo, mình mong bạn nhớ thêm một điều.', type: 'standalone_sentence'},
  {id: 'T_PERSPECTIVE_03', group: 'PERSPECTIVE', text: 'Dù đang ở đâu trên hành trình ấy, bạn vẫn xứng đáng với sự dịu dàng.', type: 'standalone_sentence'},
  {id: 'T_ENCOURAGEMENT_01', group: 'ENCOURAGEMENT', text: 'Và trước khi khép lại lá thư nhỏ này, mình muốn gửi bạn một lời động viên.', type: 'standalone_sentence'},
  {id: 'T_ENCOURAGEMENT_02', group: 'ENCOURAGEMENT', text: 'Cuối cùng, mình muốn gửi đến bạn thêm một lời nhắn.', type: 'standalone_sentence'},
  {id: 'T_ENCOURAGEMENT_03', group: 'ENCOURAGEMENT', text: 'Có một điều nhỏ nữa mà mình mong bạn sẽ mang theo.', type: 'standalone_sentence'},
];

export function stableHash(text) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index++) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function chooseTransition(combinationKey, groupId, usedTransitionIds) {
  const candidates = transitions.filter(item => item.group === groupId &&
    item.type === 'standalone_sentence' && !usedTransitionIds.has(item.id));
  if (candidates.length === 0) throw new Error(`Không còn câu chuyển tiếp phù hợp cho nhóm ${groupId}.`);
  const seed = `${combinationKey}:${groupId}:${COMPOSITION_VERSION}`;
  const transition = candidates[stableHash(seed) % candidates.length];
  usedTransitionIds.add(transition.id);
  return transition;
}

function composeParagraph(group, selectedMessages, combinationKey, usedTransitionIds) {
  const messagesByQuestion = new Map(selectedMessages.map(item => [item.questionId, item]));
  const orderedMessages = group.questionIds.map(questionId => messagesByQuestion.get(questionId)).filter(Boolean);
  if (orderedMessages.length !== group.questionIds.length) {
    throw new Error(`Thiếu thông điệp cho nhóm tự sự ${group.id}.`);
  }
  const transition = chooseTransition(combinationKey, group.id, usedTransitionIds);
  return {
    text: [transition.text, ...orderedMessages.map(item => item.text)].join(' ').replace(/\s+/g, ' ').trim(),
    transitionId: transition.id,
  };
}

export function composeLetter(answers, options = {}) {
  const version = options.knowledgeBaseVersion ?? knowledgeBase.manifest.version;
  if (version !== knowledgeBase.manifest.version) {
    const error = new Error('Phiên bản bộ câu hỏi không được hỗ trợ.');
    error.code = 'UNSUPPORTED_KNOWLEDGE_BASE_VERSION';
    throw error;
  }
  const identity = createBouquetIdentity(answers);
  const resolvedFlowers = resolveBouquet(answers);
  const selectedMessages = resolvedFlowers.map((flower, index) => {
    const question = knowledgeBase.questions[index];
    const message = resolveMessage(flower.id);
    return {
      questionId: question.id,
      answerValue: answers[index],
      flowerId: flower.id,
      messageId: message.id,
      narrativeGroup: message.narrativeGroup,
      polarity: question.polarity,
      flowerName: flower.vietnameseName,
      message: message.text,
      text: message.text,
    };
  });
  const messagesByGroup = new Map();
  for (const item of selectedMessages) {
    if (!messagesByGroup.has(item.narrativeGroup)) messagesByGroup.set(item.narrativeGroup, []);
    messagesByGroup.get(item.narrativeGroup).push(item);
  }
  const usedTransitionIds = new Set();
  const paragraphs = knowledgeBase.narrativeGroups
    .slice()
    .sort((left, right) => left.order - right.order)
    .map(group => composeParagraph(group, messagesByGroup.get(group.id) ?? [], identity.combinationKey, usedTransitionIds));
  const letterParagraphs = paragraphs.map(paragraph => paragraph.text);
  const fullText = [LETTER_OPENING, ...letterParagraphs, LETTER_CLOSING].join('\n\n');

  return {
    bouquetId: identity.numericId,
    combinationKey: identity.combinationKey,
    bouquetKey: identity.bouquetKey,
    knowledgeBaseVersion: identity.knowledgeBaseVersion,
    compositionVersion: COMPOSITION_VERSION,
    flowers: selectedMessages.map(({questionId, answerValue, flowerId, messageId, narrativeGroup, polarity, flowerName}) => ({
      questionId, answerValue, flowerId, messageId, narrativeGroup, polarity, name: flowerName,
    })),
    letter: {
      opening: LETTER_OPENING,
      paragraphs: letterParagraphs,
      closing: LETTER_CLOSING,
      fullText,
    },
    messageIds: selectedMessages.map(item => item.messageId),
    transitionIds: paragraphs.map(paragraph => paragraph.transitionId),
  };
}
