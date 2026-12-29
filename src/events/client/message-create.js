const handleAsking = require('./handlers/handleAsking');
const handleBasicReactResponse = require('./handlers/handleBasicReactResponse');
const handlePatriotSalute = require('./handlers/handlePatriotSalute');
const handleMilk = require('./handlers/handleMilk');
const handleJigsaw = require('./handlers/handleJigsaw');
const handleRaven = require('./handlers/handleRaven');
const handleMentalDespair = require('./handlers/handleMentalDespair');
const handleInSpace = require('./handlers/handleInSpace');
const handleMarioJudah = require('./handlers/handleMarioJudah');
const handleBane = require('./handlers/handleBane');
const logger = require('../../utils/logger.js');

module.exports = {
    name: 'messageCreate',
    async execute(message) {
        if (message.author.bot) {
            return;
        }

        const handlers = [
            handlePatriotSalute,
            handleBasicReactResponse,
            handleMilk,
            handleJigsaw,
            handleRaven,
            handleMentalDespair,
            handleAsking,
            handleInSpace,
            handleMarioJudah,
            handleBane,
        ];

        for (const handler of handlers) {
            try {
                await handler(message);
            } catch (err) {
                logger.error(err, {
                    handler: handler.name,
                    guildId: message.guildId,
                    channelId: message.channelId,
                    messageId: message.id,
                    authorId: message.author.id,
                });
            }
        }
    }
}
