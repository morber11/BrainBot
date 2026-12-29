const sinon = require('sinon');
const proxyquire = require('proxyquire');

describe('messageCreate event handler', () => {
    const HANDLER_NAMES = [
        'handleAsking',
        'handleBasicReactResponse',
        'handlePatriotSalute',
        'handleMilk',
        'handleJigsaw',
        'handleRaven',
        'handleMentalDespair',
        'handleInSpace',
        'handleMarioJudah',
        'handleBane',
    ];

    let handlers;
    let loggerStub;
    let messageCreate;

    beforeEach(() => {
        handlers = {};
        loggerStub = { error: sinon.stub() };

        const stubs = { '../../utils/logger.js': loggerStub };

        for (const name of HANDLER_NAMES) {
            handlers[name] = sinon.stub().resolves();
            stubs[`./handlers/${name}`] = handlers[name];
        }

        messageCreate = proxyquire('../../../events/client/message-create.js', stubs);
    });

    it('still runs the other handlers when one fails, and logs where it happened', async () => {
        const error = new Error('boom');
        handlers.handlePatriotSalute.rejects(error);

        const message = { id: 'm1', guildId: 'g1', channelId: 'c1', author: { id: 'u1', bot: false } };

        await messageCreate.execute(message);

        for (const name of HANDLER_NAMES) {
            expect(handlers[name]).to.have.been.calledOnceWith(message);
        }

        expect(loggerStub.error).to.have.been.calledOnceWith(error, sinon.match({
            guildId: 'g1',
            channelId: 'c1',
            messageId: 'm1',
            authorId: 'u1',
        }));
    });

    it('ignores messages from bots', async () => {
        await messageCreate.execute({ author: { bot: true } });

        expect(handlers.handleMilk).not.to.have.been.called;
    });
});
