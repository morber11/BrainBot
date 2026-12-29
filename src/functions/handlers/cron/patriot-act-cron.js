const cron = require('cron');
const { ChannelType } = require('discord.js');
const CONSTANTS = require('../../../utils/constants.js');
const statService = require('../../../services/system-stat-command-service.js');
const logger = require('../../../utils/logger.js');
const responseWindowUtil = require('../../../utils/response-window-util.js');

function findChannel(guild) {
    // we have to do this because of funky behaviour with .find() always finding bot/bots instead
    // manually force priority on these special channels
    const priorityChannel = guild.channels.cache.find(ch =>
        ch.type === ChannelType.GuildText && (
            ch.name.toLowerCase().includes('2fort') ||
            ch.name.toLowerCase().includes('real-fungheads')
        )
    );

    if (priorityChannel) {
        return priorityChannel;
    }

    return guild.channels.cache.find(ch =>
        ch.type === ChannelType.GuildText && (
            ch.name.toLowerCase().includes('bot') ||
            ch.name.toLowerCase() === CONSTANTS.GENERAL_CHANNEL
        )
    );
}

async function salute(guild) {
    const channel = findChannel(guild);

    if (!channel) {
        logger.info('no suitable channel for salute', { guildId: guild.id });
        return;
    }

    await channel.send('o7');
    await statService.incrementSystemStat(CONSTANTS.STATS.PATRIOT_ACT);
}

const patriotAct = (client, tz, delayMs = CONSTANTS.CRON.PATRIOT_ACT_DELAY_PERIOD) => {
    return cron.CronJob.from({
        cronTime: CONSTANTS.CRON.PATRIOT_ACT,
        onTick: async () => {
            // start the response window first as we want to rack if ANYONE posts
            // from 19:16 -> 19:17 instead of from the delay to 19:17+delay time
            // disgusting double for loop so we set the window before the delay
            for (const guild of client.guilds.cache.values()) {
                responseWindowUtil.start(CONSTANTS.RESPONSE_WINDOW.SALUTE, guild.id, 60000); // one minute
            }

            // add a small delay so the bot doesn't automatically post it at the exact time - give people some time to react
            if (delayMs > 0) {
                await new Promise(resolve => setTimeout(resolve, delayMs));
            }

            for (const guild of client.guilds.cache.values()) {
                try {
                    await salute(guild);
                } catch (err) {
                    logger.error('failed to send salute', { guildId: guild.id, err });
                }
            }
        },
        start: false,
        timeZone: tz,
    });
};

module.exports = patriotAct;
