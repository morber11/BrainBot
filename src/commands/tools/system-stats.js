const { SlashCommandBuilder } = require('discord.js');
const systemStatQuery = require('../../services/system-stat-query-service.js');
const statsUtil = require('../../utils/stats-util.js');
const CONSTANTS = require('../../utils/constants.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('system-stats')
        .setDescription('display collected system command usage statistics'),
    async execute(interaction) {
        const rows = await systemStatQuery.findAll();

        if (rows.length === 0) {
            return interaction.reply('There are no statistics recorded yet.');
        }

        const entries = rows.map(r => ({
            label: CONSTANTS.STAT_NAMES[r.stat] ?? r.stat,
            value: String(r.count),
        }));

        entries.unshift({ label: 'times i asked', value: '0' });

        const table = statsUtil.generateStatsTable(entries);
        await interaction.reply(`\`\`\`\n${table}\`\`\``);
    },
};
