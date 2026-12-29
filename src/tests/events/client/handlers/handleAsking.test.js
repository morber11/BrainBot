const sinon = require('sinon');
const proxyquire = require('proxyquire');

describe('handleAsking handler', () => {
    let handleAsking;
    let askStub;

    beforeEach(() => {
        askStub = { chanceToSend: sinon.stub().resolves(true) };

        handleAsking = proxyquire('../../../../events/client/handlers/handleAsking.js', {
            '../../../services/ask-service.js': askStub,
        });
    });

    it('calls ask.chanceToSend when message has guild', async () => {
        const message = { guild: { id: 'g1' }, guildId: 'g1', channelId: 'c1', id: 'm1', author: { id: 'u1' } };

        await handleAsking(message);
        expect(askStub.chanceToSend).to.have.been.calledWith(message);
    });

    it('does not call ask.chanceToSend when no guild', async () => {
        const message = { guild: null, guildId: null, channelId: 'c1', id: 'm2', author: { id: 'u2' } };

        await handleAsking(message);
        expect(askStub.chanceToSend).to.not.have.been.called;
    });
});
