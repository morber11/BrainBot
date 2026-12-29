function calculateDespairChange({ content, keywords, currentCount }) {
    const keywordValues = new Map();

    for (const keyword of keywords) {
        keywordValues.set(keyword.name, keyword.value ?? 1);
    }

    const words = content.toLowerCase().split(' ');
    let delta = 0;

    for (const word of words) {
        if (keywordValues.has(word)) {
            delta += keywordValues.get(word);
        }
    }

    return {
        delta,
        nextCount: calculateNextDespairCount({ currentCount, delta }).nextCount,
    };
}

function calculateNextDespairCount({ currentCount, delta }) {
    const changedCount = currentCount + delta;

    return {
        nextCount: changedCount > 0 ? changedCount : 0,
    };
}

module.exports = {
    calculateDespairChange,
    calculateNextDespairCount,
};
