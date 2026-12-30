const fs = require('node:fs');
const path = require('node:path');
const sinon = require('sinon');
const proxyquire = require('proxyquire');
const CONSTANTS = require('../../../../utils/constants.js');

describe('handleMilk handler', () => {
    let handleMilk;
    let statsStub;

    beforeEach(() => {
        statsStub = { incrementSystemStat: sinon.stub().resolves() };

        handleMilk = proxyquire('../../../../events/client/handlers/handleMilk.js', {
            '../../../services/system-stat-command-service.js': statsStub,
        });
    });

    it('replies and increments when content includes "milk"', async () => {
        const message = { content: 'I want milk', guildId: 'g1', channelId: 'c1', id: 'm1', author: { id: 'u1' }, reply: sinon.stub().resolves() };

        await handleMilk(message);

        expect(statsStub.incrementSystemStat).to.have.been.calledWith(CONSTANTS.STATS.MILK);

        const [audio] = message.reply.firstCall.args[0].files;
        expect(path.basename(audio)).to.equal('milk03.mp3');
        expect(fs.existsSync(audio)).to.equal(true);
    });

    it('replies when content includes milk in another language', async () => {
        const message = { content: 'Ich trinke MILCH', guildId: 'g1', channelId: 'c1', id: 'm3', author: { id: 'u3' }, reply: sinon.stub().resolves() };

        await handleMilk(message);

        expect(statsStub.incrementSystemStat).to.have.been.calledWith(CONSTANTS.STATS.MILK);
        expect(message.reply).to.have.been.calledOnce;
    });

    it('does not reply when content has no milk word', async () => {
        const message = { content: 'hello there', guildId: 'g1', channelId: 'c1', id: 'm4', author: { id: 'u4' }, reply: sinon.stub().resolves() };

        await handleMilk(message);

        expect(message.reply).to.not.have.been.called;
        expect(statsStub.incrementSystemStat).to.not.have.been.called;
    });
});
