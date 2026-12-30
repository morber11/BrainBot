const fs = require('node:fs');
const sinon = require('sinon');
const proxyquire = require('proxyquire');
const CONSTANTS = require('../../../../utils/constants.js');

describe('handleRaven handler', () => {
    let handleRaven;
    let statsStub;

    function createMessage(content) {
        return { content, guildId: 'g1', reply: sinon.stub().resolves() };
    }

    function sentImage(message) {
        return message.reply.firstCall.args[0].files[0];
    }

    beforeEach(() => {
        statsStub = { incrementSystemStat: sinon.stub().resolves() };

        handleRaven = proxyquire('../../../../events/client/handlers/handleRaven.js', {
            '../../../services/system-stat-command-service.js': statsStub,
        });
    });

    it('replies with a raven and increments when content includes "lost a life"', async () => {
        const message = createMessage('we lost a life');

        await handleRaven(message);

        expect(statsStub.incrementSystemStat).to.have.been.calledWith(CONSTANTS.STATS.RAVEN);
        expect(sentImage(message)).to.match(/raven-\d\.gif$/);
        expect(fs.existsSync(sentImage(message))).to.equal(true);
    });

    it('does not send the same raven twice in a row', async () => {
        sinon.stub(Math, 'random').returns(0);
        const first = createMessage('we lost a life');
        const second = createMessage('we lost a life');

        await handleRaven(first);
        await handleRaven(second);

        expect(sentImage(second)).not.to.equal(sentImage(first));
    });

    it('does not reply to other messages', async () => {
        const message = createMessage('we won a life');

        await handleRaven(message);

        expect(message.reply).not.to.have.been.called;
    });
});
