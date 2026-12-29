const sinon = require('sinon');
const proxyquire = require('proxyquire');
const CONSTANTS = require('../../../../utils/constants.js');

describe('handleJigsaw handler', () => {
    let handleJigsaw;
    let statsStub;
    let pathStub;

    beforeEach(() => {
        statsStub = { incrementSystemStat: sinon.stub().resolves() };
        pathStub = { getMediaFilePath: sinon.stub().returns('fake/path/jigsaw.jpg') };

        handleJigsaw = proxyquire('../../../../events/client/handlers/handleJigsaw.js', {
            '../../../services/system-stat-command-service.js': statsStub,
            '../../../utils/path-util.js': pathStub,
        });
    });

    it('replies and increments when content includes "make your choice"', async () => {
        const message = { content: 'please make your choice', guildId: 'g1', channelId: 'c1', id: 'm1', author: { id: 'u1' }, reply: sinon.stub().resolves() };

        await handleJigsaw(message);

        expect(statsStub.incrementSystemStat).to.have.been.calledWith(CONSTANTS.STATS.JIGSAW, CONSTANTS.STATS.JIGSAW_FRIENDLY);
        expect(message.reply).to.have.been.calledWith({ files: ['fake/path/jigsaw.jpg'] });
    });
});
