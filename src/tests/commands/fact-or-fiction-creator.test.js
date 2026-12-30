const fs = require('node:fs');
const path = require('node:path');
const sinon = require('sinon');
const proxyquire = require('proxyquire');
const CONSTANTS = require('../../utils/constants.js');

describe('Fact or Fictionator Command', () => {
    const { FACT, FICTION } = CONSTANTS.FACT_OR_FICTION.VALUES;
    const url = 'https://en.wikipedia.org/wiki/Beyond_Belief:_Fact_or_Fiction';

    let mockCommandInteraction;
    let factOrFictionServiceStub;
    let userStatServiceStub;
    let factOrFictionatorCommand;

    function expectReplyFor(value) {
        const { content, files } = mockCommandInteraction.editReply.firstCall.args[0];
        const image = files[0].attachment;
        const responses = CONSTANTS.FACT_OR_FICTION.RESPONSES.filter(({ category }) => category === value);

        expect(content).to.include(url);
        expect(responses.some(({ response }) => content.includes(response))).to.equal(true);
        expect(path.basename(image)).to.equal(`${value}.gif`);
        expect(fs.existsSync(image)).to.equal(true);
    }

    beforeEach(() => {
        factOrFictionServiceStub = { findOrCreate: sinon.stub(), update: sinon.stub().resolves() };
        userStatServiceStub = { incrementUserStat: sinon.stub().resolves() };

        factOrFictionatorCommand = proxyquire('../../commands/simple-text-commands/fact-or-fiction-creator.js', {
            '../../services/fact-or-fiction-service.js': factOrFictionServiceStub,
            '../../services/user-stat-command-service.js': userStatServiceStub,
        });

        mockCommandInteraction = {
            options: { getString: sinon.stub() },
            deferReply: sinon.stub(),
            editReply: sinon.stub(),
            user: { id: 'user-1' },
        };

        mockCommandInteraction.options.getString.withArgs('url').returns(url);
    });

    for (const value of [FACT, FICTION]) {
        it(`gives the same answer again for a story already known to be ${value}`, async () => {
            factOrFictionServiceStub.findOrCreate.resolves([{ id: 1, dataValues: { value } }, false]);

            await factOrFictionatorCommand.execute(mockCommandInteraction);

            expectReplyFor(value);
            expect(factOrFictionServiceStub.update).not.to.have.been.called;
            expect(userStatServiceStub.incrementUserStat).to.have.been.calledWith('user-1', CONSTANTS.STATS.FACT_OR_FICTION);
        });
    }

    it('saves the answer it gives for a new story', async () => {
        factOrFictionServiceStub.findOrCreate.resolves([{ id: 2, dataValues: { value: null } }, true]);

        await factOrFictionatorCommand.execute(mockCommandInteraction);

        expect(factOrFictionServiceStub.update).to.have.been.calledOnceWith(2);
        const [, savedValue] = factOrFictionServiceStub.update.firstCall.args;
        expectReplyFor(savedValue);
    });
});
