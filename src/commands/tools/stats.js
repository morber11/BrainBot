const { SlashCommandBuilder } = require('discord.js');
const statsUtil = require('../../utils/stats-util.js');
const userStatQuery = require('../../services/user-stat-query-service.js');
const userStatCommandService = require('../../services/user-stat-command-service.js');
const CONSTANTS = require('../../utils/constants.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('stats')
        .setDescription('what have you or have you not done'),
    async execute(interaction) {
        const userId = interaction.user.id;

        await userStatCommandService.incrementUserStat(userId, CONSTANTS.STATS.USER_STATS, CONSTANTS.STATS.USER_STATS_FRIENDLY);

        const rows = await userStatQuery.findAll(userId, [['count', 'DESC']]);

        if (rows.length === 0) {
            return interaction.reply('You have no recorded statistics yet.');
        }

        const entries = rows.map(r => ({
            label: r.user_friendly_name || r.stat,
            value: String(r.count),
        }));

        const table = statsUtil.generateStatsTable(entries);
        await interaction.reply(`\`\`\`\n${table}\`\`\``);
    },
};