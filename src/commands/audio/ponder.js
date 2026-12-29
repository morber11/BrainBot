const { SlashCommandBuilder } = require('discord.js');
const { playAudioInVoiceChannel } = require('../../utils/voice-chat-util');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ponder')
        .setDescription('when you want to brain'),
    async execute(interaction) {
        const url = 'https://www.youtube.com/watch?v=AXqMnPyx73E';

        await interaction.deferReply();

        await playAudioInVoiceChannel(interaction, url);

        await interaction.editReply("brain brain brain brain");
    },
};
