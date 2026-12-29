const { SlashCommandBuilder } = require('discord.js');
const customUrlService = require('../../services/custom-url-service.js');
const stringUtility = require('../../utils/string-util.js');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('dysphoria')
		.setDescription('Shows the truth.txt'),
	async execute(interaction) {
		await interaction.deferReply();

		const urls = await customUrlService.findAllByType('dysphoria', ['url']);

		if (urls.length === 0) {
			await interaction.editReply('No URLs found.');
			return;
		}

		const { url } = stringUtility.selectRandomFromArray(urls);

		await interaction.editReply(url);
	}
};