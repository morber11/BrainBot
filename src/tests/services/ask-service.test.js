const sinon = require('sinon');
const proxyquire = require('proxyquire');

describe('ask-service', () => {
    const WINNING_ROLL = 0;
    const LOSING_ROLL = 0.5;
    const COOLDOWN_MS = 48 * 60 * 60 * 1000;

    let askService;
    let randomStub;
    let clock;

    function createMessage(guildId = 'guild-1') {
        return { guildId, content: 'the sky is blue', reply: sinon.stub().resolves() };
    }

    beforeEach(() => {
        clock = sinon.useFakeTimers({ now: new Date('2026-10-15T12:00:00Z') });
        randomStub = sinon.stub(Math, 'random').returns(WINNING_ROLL);

        askService = proxyquire('../../services/ask-service.js', {
            './system-stat-command-service.js': { incrementSystemStat: sinon.stub().resolves() },
        });
    });

    it('replies when the roll wins', async () => {
        const message = createMessage();

        await askService.chanceToSend(message);

        expect(message.reply).to.have.been.calledOnceWith("i didn't ask");
    });

    it('stays quiet when the roll loses', async () => {
        randomStub.returns(LOSING_ROLL);
        const message = createMessage();

        await askService.chanceToSend(message);

        expect(message.reply).not.to.have.been.called;
    });

    it('replies at most once per server until the cooldown ends', async () => {
        const duringCooldown = createMessage();
        const otherServer = createMessage('guild-2');
        const afterCooldown = createMessage();

        await askService.chanceToSend(createMessage());
        clock.tick(COOLDOWN_MS - 1);
        await askService.chanceToSend(duringCooldown);
        await askService.chanceToSend(otherServer);
        clock.tick(1);
        await askService.chanceToSend(afterCooldown);

        expect(duringCooldown.reply).not.to.have.been.called;
        expect(otherServer.reply).to.have.been.calledOnce;
        expect(afterCooldown.reply).to.have.been.calledOnce;
    });
});
