const path = require('node:path');
const pathUtility = require('../../../utils/path-util.js');
const CONSTANTS = require('../../../utils/constants.js');
const statService = require('../../../services/system-stat-command-service.js');
const localeUtil = require('../../../utils/locale-util.js');
const logger = require('../../../utils/logger.js');

const MILK_WORDS = localeUtil.getTranslations('milk').map(word => word.toLowerCase());

module.exports = async function handleMilk(message) {
    try {
        const msgContent = message.content.normalize('NFC').toLowerCase();
        const hasMilkWord = MILK_WORDS.some(word => msgContent.includes(word));

        if (!(hasMilkWord || msgContent.includes(CONSTANTS.EMOJI.MILK))) {
            return;
        }

        const audioPath = pathUtility.getMediaFilePath(path.join(__dirname, '..'), 'audio', 'milk03.mp3');

        await statService.incrementSystemStat(CONSTANTS.STATS.MILK, CONSTANTS.STATS.MILK_FRIENDLY);
        await message.reply({ files: [audioPath] });
    } catch (err) {
        logger.error(err, { handler: 'handleMilk' });
    }
}
