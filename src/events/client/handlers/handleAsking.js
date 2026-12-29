const ask = require('../../../services/ask-service.js');

module.exports = async function handleAsking(message) {
    if (!message.guild) return;

    await ask.chanceToSend(message);
}
