const { SlashCommandBuilder } = require('discord.js');
const { playAudioInVoiceChannel } = require('../../utils/voice-chat-util');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('kys')
        .setDescription('young man'),
    async execute(interaction) {
        const url = 'https://www.youtube.com/watch?v=SQsmW0mMKZc'

        await interaction.deferReply();

        await playAudioInVoiceChannel(interaction, url);

        await interaction.editReply("young man");
    },
};