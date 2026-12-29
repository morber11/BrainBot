const LONG_MESSAGE_THRESHOLD = 70;

// statements
const LEADING_QUESTION_WORD_REGEX = /^(?:what|who|whom|whose|which|where|when|why|how)\b/i;
const LEADING_AUX_VERB_REGEX = /^(?:do|does|did|is|are|am|was|were|can|could|will|would|should|shall|may|might|must|have|has|had)\b/i;
// catches question words in the middle of sentences
const QUESTION_WORD_PLUS_AUX_REGEX = /\b(?:what|who|whom|whose|which|where|when|why|how)\s+(?:do|does|did|is|are|am|was|were|can|could|will|would|should|shall|may|might|must|have|has|had)\b/i;
const LEADING_MENTION_REGEX = /^(?:@\S+|<\S+>)\s*/g;

function isQuestion(content) {
    // ignore leading @mentions
    const withoutMentions = content.trim().replace(LEADING_MENTION_REGEX, '');

    return withoutMentions.endsWith('?')
        || LEADING_QUESTION_WORD_REGEX.test(withoutMentions)
        || LEADING_AUX_VERB_REGEX.test(withoutMentions)
        || QUESTION_WORD_PLUS_AUX_REGEX.test(withoutMentions);
}

function evaluateAskResponse({ content, roll }) {
    const original = content || '';
    const normalized = original.toLowerCase();

    if (normalized.includes("i didn't ask") || isQuestion(normalized)) {
        return { replyText: null };
    }

    const isLong = original.trim().length > LONG_MESSAGE_THRESHOLD;
    const leadingMatch = original.match(/^\s*i\s+\S+([\s\S]*)$/i);

    if (isLong && leadingMatch) {
        if (roll < 80) {
            return { replyText: "i didn't ask" };
        }

        if (roll < 90) {
            return { replyText: "that's a lot of words to not ask" };
        }

        return { replyText: "i didn't ask" + leadingMatch[1] };
    }

    if (isLong && roll >= 90) {
        return { replyText: "that's a lot of words to not ask" };
    }

    if (leadingMatch && roll >= 90) {
        return { replyText: "i didn't ask" + leadingMatch[1] };
    }

    return { replyText: "i didn't ask" };
}

module.exports = {
    evaluateAskResponse,
};
