const fs = require('node:fs');
const sinon = require('sinon');
const proxyquire = require('proxyquire');
const CONSTANTS = require('../../utils/constants.js');

describe('Spooks-wisdom Command', () => {
    let mockCommandInteraction;
    let statsStub;
    let userStatsStub;
    let stringUtilityStub;
    let spookswisdomCommand;

    beforeEach(() => {
        stringUtilityStub = { selectRandomFromArray: sinon.stub().callsFake(items => items[0]) };
        statsStub = { incrementSystemStat: sinon.stub().resolves() };
        userStatsStub = { incrementUserStat: sinon.stub().resolves() };

        spookswisdomCommand = proxyquire('../../commands/simple-text-commands/spooks-wisdom.js', {
            '../../utils/string-util.js': stringUtilityStub,
            '../../services/system-stat-command-service.js': statsStub,
            '../../services/user-stat-command-service.js': userStatsStub,
        });

        mockCommandInteraction = {
            deferReply: sinon.stub(),
            editReply: sinon.stub(),
            user: { id: 'u1' },
            guildId: 'g1',
        };
    });

    it('replies with a master gregory quote and its image', async () => {
        await spookswisdomCommand.execute(mockCommandInteraction);

        const { content, files } = mockCommandInteraction.editReply.firstCall.args[0];
        expect(content).to.equal('*There is a ringing in my ear*');
        expect(files[0]).to.match(/spookswisdom-1\.jpg$/);
        expect(statsStub.incrementSystemStat).to.have.been.calledWith(CONSTANTS.STATS.SPOOKS_WISDOM);
        expect(userStatsStub.incrementUserStat).to.have.been.calledWith('u1', CONSTANTS.STATS.SPOOKS_WISDOM);
    });

    it('does not repeat any of the last ten quotes', async () => {
        for (let i = 0; i < 11; i++) {
            await spookswisdomCommand.execute(mockCommandInteraction);
        }

        const quotes = mockCommandInteraction.editReply.args.map(([reply]) => reply.content);
        expect(new Set(quotes).size).to.equal(11);
    });

    it('has an image for every quote', async () => {
        await spookswisdomCommand.execute(mockCommandInteraction);
        const [quotes] = stringUtilityStub.selectRandomFromArray.firstCall.args;

        for (const quote of quotes) {
            stringUtilityStub.selectRandomFromArray.callsFake(() => quote);

            await spookswisdomCommand.execute(mockCommandInteraction);

            const [image] = mockCommandInteraction.editReply.lastCall.args[0].files;
            expect(fs.existsSync(image), quote.phrase).to.equal(true);
        }
    });
});
