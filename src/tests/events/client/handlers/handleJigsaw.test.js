const fs = require('node:fs');
const path = require('node:path');
const sinon = require('sinon');
const proxyquire = require('proxyquire');
const CONSTANTS = require('../../../../utils/constants.js');

describe('handleJigsaw handler', () => {
    let handleJigsaw;
    let statsStub;

    beforeEach(() => {
        statsStub = { incrementSystemStat: sinon.stub().resolves() };

        handleJigsaw = proxyquire('../../../../events/client/handlers/handleJigsaw.js', {
            '../../../services/system-stat-command-service.js': statsStub,
        });
    });

    it('replies and increments when content includes "make your choice"', async () => {
        const message = { content: 'please make your choice', guildId: 'g1', channelId: 'c1', id: 'm1', author: { id: 'u1' }, reply: sinon.stub().resolves() };

        await handleJigsaw(message);

        expect(statsStub.incrementSystemStat).to.have.been.calledWith(CONSTANTS.STATS.JIGSAW);

        const [image] = message.reply.firstCall.args[0].files;
        expect(path.basename(image)).to.equal('jigsaw.jpg');
        expect(fs.existsSync(image)).to.equal(true);
    });
});
