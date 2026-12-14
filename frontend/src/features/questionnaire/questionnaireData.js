import questions from '../../../../knowledge-base/v2/questions.json' with {type: 'json'};
import responseScales from '../../../../knowledge-base/v2/response-scales.json' with {type: 'json'};
import narrativeGroups from '../../../../knowledge-base/v2/narrative-groups.json' with {type: 'json'};

export {questions, narrativeGroups};
export const responseScale = responseScales[0];
export const levels = responseScale.levels;
export const themes = narrativeGroups.slice().sort((left, right) => left.order - right.order).map(group => group.title);
