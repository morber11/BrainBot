const { SlashCommandBuilder } = require('discord.js');
const { playAudioInVoiceChannel } = require('../../utils/voice-chat-util');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('waterphone')
        .setDescription('WAAAAAAAAAAAAAAAAAAAAAAAAAAA'),
    async execute(interaction) {
        const url = 'https://www.youtube.com/watch?v=WJIP2C9v654';

        await interaction.deferReply();

        await playAudioInVoiceChannel(interaction, url);

        await interaction.editReply("WAAAAAAAAAAAAAAAAAAAAAAAAAAA");
    },
};
