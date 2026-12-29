const { SlashCommandBuilder } = require('discord.js');
const stringUtility = require('../../utils/string-util.js');
const CONSTANTS = require('../../utils/constants.js');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('9ball')
		.setDescription('consult the magic 9 ball')
		.addStringOption(option =>
			option.setName('question')
				.setDescription('the question to ask')
				.setRequired(true),
		),
	async execute(interaction) {
		await interaction.deferReply();

		const question = interaction.options.getString('question');
		const answer = stringUtility.selectRandomFromArray(CONSTANTS.MAGIC_BALL.RESPONSES);

		const response = [
			'You have pondered the Magic 9-Ball for guidance',
			`Your answer is: ${answer.response}.`,
			`Your question was: "${question}"`,
		].join('\n');

		await interaction.editReply(response);
	}
};