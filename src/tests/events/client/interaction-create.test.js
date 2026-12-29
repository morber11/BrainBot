const sinon = require('sinon');
const proxyquire = require('proxyquire');

describe('interactionCreate event handler', () => {
    let handler;
    let loggerStub;

    function createInteraction(command, { replied, deferred = false }) {
        return {
            isChatInputCommand: () => true,
            commandName: 'test',
            replied,
            deferred,
            reply: sinon.stub().resolves(),
            editReply: sinon.stub().resolves(),
            client: { commands: new Map([['test', command]]) },
        };
    }

    beforeEach(() => {
        loggerStub = { error: sinon.stub() };

        handler = proxyquire('../../../events/client/interaction-create.js', {
            '../../utils/logger.js': loggerStub,
        });
    });

    it('tells the user when a command fails before responding', async () => {
        const command = { execute: sinon.stub().rejects(new Error('boom')) };
        const interaction = createInteraction(command, { replied: false });

        await handler.execute(interaction);

        expect(loggerStub.error).to.have.been.calledOnce;
        expect(interaction.reply).to.have.been.calledOnce;
    });

    it('tells the user when a command fails after deferring', async () => {
        const command = { execute: sinon.stub().rejects(new Error('boom')) };
        const interaction = createInteraction(command, { replied: false, deferred: true });

        await handler.execute(interaction);

        expect(loggerStub.error).to.have.been.calledOnce;
        expect(interaction.editReply).to.have.been.calledOnce;
        expect(interaction.reply).not.to.have.been.called;
    });

    it('shows the message meant for the user when the error has one', async () => {
        const error = new Error('user is not in a voice channel');
        error.userMessage = 'join a voice channel';

        const command = { execute: sinon.stub().rejects(error) };
        const interaction = createInteraction(command, { replied: false, deferred: true });

        await handler.execute(interaction);

        expect(interaction.editReply).to.have.been.calledWith('join a voice channel');
    });

    it('only logs when a command fails after it already responded', async () => {
        const command = { execute: sinon.stub().rejects(new Error('boom')) };
        const interaction = createInteraction(command, { replied: true });

        await handler.execute(interaction);

        expect(loggerStub.error).to.have.been.calledOnce;
        expect(interaction.reply).not.to.have.been.called;
    });
});
