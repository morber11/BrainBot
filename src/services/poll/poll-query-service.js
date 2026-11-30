const Sequelize = require('sequelize');
const Poll = require('../../dal/models/poll.js');

async function findActivePollByMessageId(messageId) {
    return Poll.findOne({
        where: { messageId, ended: false },
    });
}

async function findPollsEndingBy(cutoff) {
    return Poll.findAll({
        where: {
            ended: false,
            endsAt: { [Sequelize.Op.lte]: cutoff },
        },
    });
}

async function findPollById(id) {
    return Poll.findByPk(id);
}

module.exports = { findActivePollByMessageId, findPollsEndingBy, findPollById };
