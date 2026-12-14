import {AnswerValidationError, normalizeAnswers} from '../../../knowledge-base/utils/answerValidation.js';
import {manifest} from '../../../knowledge-base/runtime.js';

export function validateCompositionRequest(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AnswerValidationError('INVALID_REQUEST_BODY', 'Nội dung yêu cầu không hợp lệ.');
  }
  if (body.knowledgeBaseVersion !== manifest.version) {
    throw new AnswerValidationError('UNSUPPORTED_KNOWLEDGE_BASE_VERSION', 'Phiên bản bộ câu hỏi không được hỗ trợ.');
  }
  if (Object.keys(body).some(key => !['knowledgeBaseVersion', 'answers'].includes(key))) {
    throw new AnswerValidationError('INVALID_REQUEST_BODY', 'Nội dung yêu cầu không hợp lệ.');
  }
  return normalizeAnswers(body.answers, body.knowledgeBaseVersion);
}
