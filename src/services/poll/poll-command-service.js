const Poll = require('../../dal/models/poll.js');

async function createPoll(attrs) {
    return Poll.create(attrs);
}

async function markEnded(id) {
    return Poll.update({ ended: true }, { where: { id } });
}

async function saveVotes(id, votes) {
    return Poll.update({ votes }, { where: { id } });
}

module.exports = { createPoll, markEnded, saveVotes };
