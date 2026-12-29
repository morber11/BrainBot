const { MessageFlags } = require('discord.js');
const logger = require('../../utils/logger.js');

module.exports = {
    name: 'interactionCreate',
    async execute(interaction) {

        if (interaction.isChatInputCommand()) {
            const { client, commandName } = interaction;
            const command = client.commands.get(commandName);

            if (!command) return;

            try {
                await command.execute(interaction, client);
            } catch (err) {
                logger.error(err, { handler: 'interactionCreate', commandName });

                // if already replied, don't spam more replies
                // otherwise it'll loop forever in errs
                if (interaction.replied) return;

                const content = err.userMessage ?? 'Something went wrong while executing this command';

                if (interaction.deferred) {
                    await interaction.editReply(content);
                    return;
                }

                await interaction.reply({ content, flags: MessageFlags.Ephemeral });
            }
        }
    }
}